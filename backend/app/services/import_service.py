
from datetime import date, datetime
from pathlib import Path

from openpyxl import load_workbook
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.partner import Partner
from app.models.import_batch import ImportBatch
from app.models.import_row import ImportRow
from app.models.user import User


REQUIRED_COLUMNS = {"name", "partner_type"}

ALLOWED_COLUMNS = {
    "name",
    "legal_name",
    "partner_type",
    "industry",
    "website",
    "email",
    "phone",
    "address",
    "city",
    "country",
    "description"
}


def normalize_value(value):
    """Convert Excel values into JSON-safe values."""
    if value is None:
        return None

    if isinstance(value, (datetime, date)):
        return value.isoformat()

    return str(value).strip()


def validate_partner_data(data):
    """Validate the required partner fields."""

    name = data.get("name")
    partner_type = data.get("partner_type")

    if not name:
        raise ValueError("Partner name is required.")

    if not partner_type:
        raise ValueError("Partner type is required.")

    if len(name) > 200:
        raise ValueError("Partner name is too long.")

    if len(partner_type) > 50:
        raise ValueError("Partner type is too long.")

    email = data.get("email")

    if email and ("@" not in email or email.startswith("@")):
        raise ValueError("Invalid email format.")


def find_existing_partner(name):
    """Find an existing partner using a case-insensitive name."""

    return db.session.execute(
        select(Partner).where(
            func.lower(Partner.name) == name.strip().lower(),
            Partner.status != "archived"
        )
    ).scalar_one_or_none()


def serialize_import_batch(batch):
    duplicate_rows = db.session.execute(
        select(func.count(ImportRow.id)).where(
            ImportRow.batch_id == batch.id,
            ImportRow.status == "duplicate"
        )
    ).scalar_one()

    return {
        "id": batch.id,
        "original_filename": batch.original_filename,
        "source_name": batch.source_name,
        "source_description": batch.source_description,
        "import_type": batch.import_type,
        "status": batch.status,
        "total_rows": batch.total_rows,
        "successful_rows": batch.successful_rows,
        "failed_rows": batch.failed_rows,
        "duplicate_rows": duplicate_rows,
        "created_at": batch.created_at.isoformat()
    }



def import_partners_from_excel(
    file,
    filename,
    source_name=None,
    source_description=None,
    created_by_user_id=None
):
    if not filename or Path(filename).suffix.lower() != ".xlsx":
        raise ValueError("Only .xlsx files are supported.")

    if created_by_user_id is not None:
        user = db.session.get(User, created_by_user_id)
        if not user or not user.is_active:
            raise ValueError("Invalid or inactive user.")

    try:
        workbook = load_workbook(file, read_only=True, data_only=True)
    except Exception:
        raise ValueError("Unable to read the Excel file.")

    try:
        worksheet = workbook.active

        header_values = next(
            worksheet.iter_rows(min_row=1, max_row=1, values_only=True),
            None
        )

        if not header_values:
            raise ValueError("The Excel file is empty.")

        headers = [
            str(value).strip().lower() if value is not None else ""
            for value in header_values
        ]

        if len(headers) != len(set(headers)):
            raise ValueError("Duplicate column names are not allowed.")

        missing_columns = REQUIRED_COLUMNS - set(headers)
        if missing_columns:
            raise ValueError(
                f"Missing required columns: {', '.join(sorted(missing_columns))}"
            )

        unknown_columns = set(headers) - ALLOWED_COLUMNS
        if unknown_columns:
            raise ValueError(
                f"Unknown columns: {', '.join(sorted(unknown_columns))}"
            )

        batch = ImportBatch(
            created_by_user_id=created_by_user_id,
            original_filename=Path(filename).name,
            source_name=source_name,
            source_description=source_description,
            import_type="partners",
            status="processing"
        )

        db.session.add(batch)
        db.session.commit()

        batch_id = batch.id
        successful_rows = 0
        failed_rows = 0
        total_rows = 0

        for row_number, values in enumerate(
            worksheet.iter_rows(min_row=2, values_only=True),
            start=2
        ):
            if not any(value is not None for value in values):
                continue

            total_rows += 1

            raw_data = {
                headers[index]: normalize_value(value)
                for index, value in enumerate(values)
                if index < len(headers) and headers[index]
            }

            partner_data = {
                key: value
                for key, value in raw_data.items()
                if key in ALLOWED_COLUMNS
            }

            try:
                validate_partner_data(partner_data)

                existing_partner = find_existing_partner(
                    partner_data["name"]
                )

                if existing_partner:
                    import_row = ImportRow(
                        batch_id=batch_id,
                        row_number=row_number,
                        raw_data=raw_data,
                        status="duplicate",
                        matched_partner_id=existing_partner.id
                    )

                    db.session.add(import_row)
                    db.session.commit()
                    continue

                # Savepoint: an error here only rolls back this row.
                with db.session.begin_nested():
                    partner = Partner(**partner_data)
                    db.session.add(partner)
                    db.session.flush()

                    import_row = ImportRow(
                        batch_id=batch_id,
                        row_number=row_number,
                        raw_data=raw_data,
                        status="imported",
                        matched_partner_id=partner.id
                    )

                    db.session.add(import_row)
                    db.session.flush()

                db.session.commit()
                successful_rows += 1

            except ValueError as error:
                failed_row = ImportRow(
                    batch_id=batch_id,
                    row_number=row_number,
                    raw_data=raw_data,
                    status="failed",
                    error_message=str(error)
                )

                db.session.add(failed_row)
                db.session.commit()
                failed_rows += 1

            except IntegrityError:
                # The nested transaction has already rolled back.
                failed_row = ImportRow(
                    batch_id=batch_id,
                    row_number=row_number,
                    raw_data=raw_data,
                    status="failed",
                    error_message="Database constraint violation."
                )

                db.session.add(failed_row)
                db.session.commit()
                failed_rows += 1

        batch = db.session.get(ImportBatch, batch_id)
        batch.total_rows = total_rows
        batch.successful_rows = successful_rows
        batch.failed_rows = failed_rows
        batch.status = (
            "completed_with_errors" if failed_rows > 0 else "completed"
        )

        db.session.commit()

        return serialize_import_batch(batch)

    except Exception:
        db.session.rollback()

        batch = db.session.get(ImportBatch, batch_id) if "batch_id" in locals() else None

        if batch:
            imported_count = db.session.execute(
                select(func.count(ImportRow.id)).where(
                    ImportRow.batch_id == batch_id,
                    ImportRow.status == "imported"
                )
            ).scalar_one()

            failed_count = db.session.execute(
                select(func.count(ImportRow.id)).where(
                    ImportRow.batch_id == batch_id,
                    ImportRow.status == "failed"
                )
            ).scalar_one()

            batch.successful_rows = imported_count
            batch.failed_rows = failed_count
            batch.status = "failed"
            db.session.commit()

        raise

    finally:
        workbook.close()


def get_import_batch(batch_id):
    batch = db.session.get(ImportBatch, batch_id)

    if not batch:
        raise LookupError("Import batch not found.")

    return serialize_import_batch(batch)


def get_import_batch_rows(batch_id):
    batch = db.session.get(ImportBatch, batch_id)

    if not batch:
        raise LookupError("Import batch not found.")

    statement = (
        select(ImportRow)
        .where(ImportRow.batch_id == batch_id)
        .order_by(ImportRow.row_number)
    )

    rows = db.session.execute(statement).scalars().all()

    return [
        {
            "id": row.id,
            "batch_id": row.batch_id,
            "row_number": row.row_number,
            "raw_data": row.raw_data,
            "status": row.status,
            "matched_partner_id": row.matched_partner_id,
            "error_message": row.error_message,
            "imported_at": row.imported_at.isoformat()
        }
        for row in rows
    ]
