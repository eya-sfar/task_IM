
from datetime import date

from sqlalchemy import select

from app.extensions import db
from app.models.partner import Partner
from app.models.department import Department
from app.models.user import User
from app.models.collaboration import Collaboration


ALLOWED_STATUSES = {
    "proposed",
    "negotiating",
    "active",
    "completed",
    "rejected",
    "cancelled"
}

ALLOWED_TYPES = {
    "sponsorship",
    "strategic_partnership",
    "event_partnership",
    "in_kind",
    "media_partnership",
    "other"
}


def parse_date(value):
    """Convertit une date ISO en objet date Python."""
    if value is None or value == "":
        return None

    if isinstance(value, date):
        return value

    try:
        return date.fromisoformat(value)
    except (ValueError, TypeError):
        raise ValueError("Invalid date format. Use YYYY-MM-DD.")


def serialize_collaboration(collaboration):
    return {
        "id": collaboration.id,
        "partner_id": collaboration.partner_id,
        "department_id": collaboration.department_id,
        "created_by_user_id": collaboration.created_by_user_id,
        "creator_name_snapshot": collaboration.creator_name_snapshot,
        "title": collaboration.title,
        "collaboration_type": collaboration.collaboration_type,
        "status": collaboration.status,
        "start_date": (
            collaboration.start_date.isoformat()
            if collaboration.start_date else None
        ),
        "end_date": (
            collaboration.end_date.isoformat()
            if collaboration.end_date else None
        ),
        "description": collaboration.description,
        "created_at": collaboration.created_at.isoformat(),
        "updated_at": collaboration.updated_at.isoformat()
    }


def get_partner_collaborations(partner_id):
    partner = db.session.get(Partner, partner_id)

    if not partner:
        raise LookupError("Partner not found.")

    statement = (
        select(Collaboration)
        .where(Collaboration.partner_id == partner_id)
        .order_by(Collaboration.created_at.desc())
    )

    collaborations = db.session.execute(statement).scalars().all()

    return [
        serialize_collaboration(item)
        for item in collaborations
    ]


def get_all_collaborations():
    statement = (
        select(Collaboration)
        .order_by(Collaboration.created_at.desc())
    )

    collaborations = db.session.execute(statement).scalars().all()

    return [
        serialize_collaboration(item)
        for item in collaborations
    ]


def get_collaboration_by_id(collaboration_id):
    collaboration = db.session.get(Collaboration, collaboration_id)

    if not collaboration:
        raise LookupError("Collaboration not found.")

    return serialize_collaboration(collaboration)


def create_collaboration(partner_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    # 1. Verify partner
    partner = db.session.get(Partner, partner_id)

    if not partner:
        raise LookupError("Partner not found.")

    if partner.status == "archived":
        raise ValueError("Cannot create a collaboration with an archived partner.")

    # 2. Verify department
    department_id = data.get("department_id")

    if department_id is None:
        raise ValueError("department_id is required.")

    try:
        department_id = int(department_id)
    except (ValueError, TypeError):
        raise ValueError("department_id must be an integer.")

    department = db.session.get(Department, department_id)

    if not department or not department.is_active:
        raise ValueError("Department not found or inactive.")

    # 3. Validate title
    title = data.get("title")

    if not isinstance(title, str) or not title.strip():
        raise ValueError("A collaboration title is required.")

    # 4. Validate collaboration type
    collaboration_type = data.get("collaboration_type")

    if collaboration_type is not None:
        if collaboration_type not in ALLOWED_TYPES:
            raise ValueError("Invalid collaboration_type.")

    # 5. Validate status
    status = data.get("status", "proposed")

    if status not in ALLOWED_STATUSES:
        raise ValueError("Invalid collaboration status.")

    # 6. Validate dates
    start_date = parse_date(data.get("start_date"))
    end_date = parse_date(data.get("end_date"))

    if start_date and end_date and end_date < start_date:
        raise ValueError("end_date cannot be earlier than start_date.")

    # 7. Optional creator
    created_by_user_id = data.get("created_by_user_id")
    creator_name_snapshot = None

    if created_by_user_id is not None:
        try:
            created_by_user_id = int(created_by_user_id)
        except (ValueError, TypeError):
            raise ValueError("created_by_user_id must be an integer.")

        user = db.session.get(User, created_by_user_id)

        if not user or not user.is_active:
            raise ValueError("User not found or inactive.")

        creator_name_snapshot = user.full_name

    # 8. Create collaboration
    collaboration = Collaboration(
        partner_id=partner_id,
        department_id=department_id,
        created_by_user_id=created_by_user_id,
        creator_name_snapshot=creator_name_snapshot,
        title=title.strip(),
        collaboration_type=collaboration_type,
        status=status,
        start_date=start_date,
        end_date=end_date,
        description=data.get("description")
    )

    db.session.add(collaboration)
    db.session.commit()

    return serialize_collaboration(collaboration)


def update_collaboration(collaboration_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    collaboration = db.session.get(Collaboration, collaboration_id)

    if not collaboration:
        raise LookupError("Collaboration not found.")

    # Update title
    if "title" in data:
        title = data["title"]

        if not isinstance(title, str) or not title.strip():
            raise ValueError("Title cannot be empty.")

        collaboration.title = title.strip()

    # Update type
    if "collaboration_type" in data:
        collaboration_type = data["collaboration_type"]

        if collaboration_type is not None:
            if collaboration_type not in ALLOWED_TYPES:
                raise ValueError("Invalid collaboration_type.")

        collaboration.collaboration_type = collaboration_type

    # Update description
    if "description" in data:
        collaboration.description = data["description"]

    # Update dates
    if "start_date" in data:
        collaboration.start_date = parse_date(data["start_date"])

    if "end_date" in data:
        collaboration.end_date = parse_date(data["end_date"])

    if (
        collaboration.start_date
        and collaboration.end_date
        and collaboration.end_date < collaboration.start_date
    ):
        raise ValueError("end_date cannot be earlier than start_date.")

    db.session.commit()

    return serialize_collaboration(collaboration)


def update_collaboration_status(collaboration_id, new_status):
    if new_status not in ALLOWED_STATUSES:
        raise ValueError("Invalid collaboration status.")

    collaboration = db.session.get(Collaboration, collaboration_id)

    if not collaboration:
        raise LookupError("Collaboration not found.")

    collaboration.status = new_status

    db.session.commit()

    return serialize_collaboration(collaboration)
