
from datetime import datetime, timezone
from sqlalchemy.dialects.postgresql import JSONB
from app.extensions import db


class ImportRow(db.Model):
    __tablename__ = "import_rows"

    __table_args__ = (
        db.UniqueConstraint(
            "batch_id",
            "row_number",
            name="uq_import_batch_row"
        ),
    )

    id = db.Column(db.Integer, primary_key=True)

    batch_id = db.Column(
        db.Integer,
        db.ForeignKey("import_batches.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    row_number = db.Column(db.Integer, nullable=False)

    # Original Excel row preserved as JSON
    raw_data = db.Column(JSONB, nullable=False)

    status = db.Column(
        db.String(50),
        default="pending",
        nullable=False
    )

    matched_partner_id = db.Column(
        db.Integer,
        db.ForeignKey("partners.id", ondelete="SET NULL"),
        nullable=True
    )

    error_message = db.Column(db.Text)

    imported_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<ImportRow batch={self.batch_id} row={self.row_number}>"
