
from datetime import datetime, date, timezone

from sqlalchemy import select

from app.extensions import db
from app.models.partner import Partner
from app.models.contact import PartnerContact
from app.models.interaction import Interaction
from app.models.department import Department
from app.models.user import User


ALLOWED_TYPES = {
    "email",
    "phone_call",
    "meeting",
    "linkedin",
    "event",
    "other",
}

EDITABLE_FIELDS = {
    "interaction_type",
    "subject",
    "notes",
    "interaction_date",
    "next_follow_up",
    "outcome",
}


def serialize_interaction(interaction):
    return {
        "id": interaction.id,
        "partner_id": interaction.partner_id,
        "partner_contact_id": interaction.partner_contact_id,
        "department_id": interaction.department_id,
        "created_by_user_id": interaction.created_by_user_id,
        "actor_name_snapshot": interaction.actor_name_snapshot,
        "interaction_type": interaction.interaction_type,
        "subject": interaction.subject,
        "notes": interaction.notes,
        "interaction_date": interaction.interaction_date.isoformat(),
        "next_follow_up": (
            interaction.next_follow_up.isoformat()
            if interaction.next_follow_up else None
        ),
        "outcome": interaction.outcome,
        "created_at": interaction.created_at.isoformat(),
    }


def parse_interaction_date(value):
    if value is None:
        return datetime.now(timezone.utc)

    if not isinstance(value, str):
        raise ValueError("interaction_date must be an ISO date string")

    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))

        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)

        return parsed

    except ValueError:
        raise ValueError("Invalid interaction_date format")


def parse_follow_up(value):
    if value is None or value == "":
        return None

    if not isinstance(value, str):
        raise ValueError("next_follow_up must be a date string")

    try:
        return date.fromisoformat(value)
    except ValueError:
        raise ValueError("Invalid next_follow_up format (YYYY-MM-DD)")


def get_partner_interactions(partner_id):
    partner = db.session.get(Partner, partner_id)

    if partner is None:
        raise LookupError("Partner not found")

    interactions = db.session.scalars(
        select(Interaction)
        .where(Interaction.partner_id == partner_id)
        .order_by(Interaction.interaction_date.desc())
    ).all()

    return [
        serialize_interaction(item)
        for item in interactions
    ]


def create_interaction(partner_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")

    partner = db.session.get(Partner, partner_id)

    if partner is None or partner.status == "archived":
        raise LookupError("Active partner not found")

    department_id = data.get("department_id")
    if not isinstance(department_id, int) or isinstance(department_id, bool):
        raise ValueError("A valid department_id is required")

    department = db.session.get(Department, department_id)

    if department is None or not department.is_active:
        raise ValueError("Department not found or inactive")

    contact_id = data.get("partner_contact_id")

    if contact_id is not None:
        if not isinstance(contact_id, int) or isinstance(contact_id, bool):
            raise ValueError("Invalid partner_contact_id")

        link = db.session.scalar(
            select(PartnerContact).where(
                PartnerContact.id == contact_id,
                PartnerContact.partner_id == partner_id
            )
        )

        if link is None:
            raise ValueError(
                "The selected contact is not associated with this partner"
            )

    user_id = data.get("created_by_user_id")
    actor_name = None

    if user_id is not None:
        if not isinstance(user_id, int) or isinstance(user_id, bool):
            raise ValueError("Invalid created_by_user_id")

        user = db.session.get(User, user_id)

        if user is None:
            raise ValueError("User not found")

        actor_name = user.full_name

    interaction_type = data.get("interaction_type")
    subject = data.get("subject")

    if interaction_type not in ALLOWED_TYPES:
        raise ValueError("Invalid interaction_type")

    if not isinstance(subject, str) or not subject.strip():
        raise ValueError("Subject is required")

    interaction = Interaction(
        partner_id=partner_id,
        partner_contact_id=contact_id,
        department_id=department_id,
        created_by_user_id=user_id,
        actor_name_snapshot=actor_name,
        interaction_type=interaction_type,
        subject=subject.strip(),
        notes=data.get("notes"),
        interaction_date=parse_interaction_date(
            data.get("interaction_date")
        ),
        next_follow_up=parse_follow_up(
            data.get("next_follow_up")
        ),
        outcome=data.get("outcome"),
    )

    db.session.add(interaction)
    db.session.commit()

    return serialize_interaction(interaction)


def update_interaction(interaction_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")

    interaction = db.session.get(Interaction, interaction_id)

    if interaction is None:
        raise LookupError("Interaction not found")

    if "interaction_type" in data:
        if data["interaction_type"] not in ALLOWED_TYPES:
            raise ValueError("Invalid interaction_type")

        interaction.interaction_type = data["interaction_type"]

    if "subject" in data:
        if not isinstance(data["subject"], str) or not data["subject"].strip():
            raise ValueError("Subject cannot be empty")

        interaction.subject = data["subject"].strip()

    if "notes" in data:
        interaction.notes = data["notes"]

    if "outcome" in data:
        interaction.outcome = data["outcome"]

    if "interaction_date" in data:
        interaction.interaction_date = parse_interaction_date(
            data["interaction_date"]
        )

    if "next_follow_up" in data:
        interaction.next_follow_up = parse_follow_up(
            data["next_follow_up"]
        )

    db.session.commit()

    return serialize_interaction(interaction)
