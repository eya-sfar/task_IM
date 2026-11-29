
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
    """Convert an interaction into JSON-friendly data."""

    partner = db.session.get(Partner, interaction.partner_id)

    partner_contact = (
        db.session.get(PartnerContact, interaction.partner_contact_id)
        if interaction.partner_contact_id
        else None
    )

    contact = partner_contact.contact if partner_contact else None

    performed_by = (
        db.session.get(User, interaction.performed_by_user_id)
        if interaction.performed_by_user_id
        else None
    )

    created_by = (
        db.session.get(User, interaction.created_by_user_id)
        if interaction.created_by_user_id
        else None
    )

    return {
        "id": interaction.id,

        "partner_id": interaction.partner_id,
        "partner": {
            "id": partner.id,
            "name": partner.name,
        } if partner else None,

        "partner_contact_id": interaction.partner_contact_id,
        "contact": {
            "id": contact.id,
            "full_name": contact.full_name,
            "job_title": partner_contact.job_title,
            "email": contact.email,
        } if contact else None,

        "department_id": interaction.department_id,

        "performed_by_user_id": interaction.performed_by_user_id,
        "performed_by": {
            "id": performed_by.id,
            "full_name": performed_by.full_name,
        } if performed_by else None,

        "created_by_user_id": interaction.created_by_user_id,
        "created_by": {
            "id": created_by.id,
            "full_name": created_by.full_name,
        } if created_by else None,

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

    performed_by_user_id = data.get("performed_by_user_id")

    if performed_by_user_id is not None:
        if (
            not isinstance(performed_by_user_id, int)
            or isinstance(performed_by_user_id, bool)
        ):
            raise ValueError("Invalid performed_by_user_id")

        performed_by_user = db.session.get(User, performed_by_user_id)

        if performed_by_user is None or not performed_by_user.is_active:
            raise ValueError("Performing user not found or inactive")

    created_by_user_id = data.get("created_by_user_id")
    actor_name = None

    if created_by_user_id is not None:
        if (
            not isinstance(created_by_user_id, int)
            or isinstance(created_by_user_id, bool)
        ):
            raise ValueError("Invalid created_by_user_id")

        created_by_user = db.session.get(User, created_by_user_id)

        if created_by_user is None:
            raise ValueError("Creating user not found")

        actor_name = created_by_user.full_name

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
        performed_by_user_id=performed_by_user_id,
        created_by_user_id=created_by_user_id,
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
def delete_interaction(interaction_id):
    interaction = db.session.get(Interaction, interaction_id)

    if interaction is None:
        raise LookupError("Interaction not found")

    db.session.delete(interaction)
    db.session.commit()

    return {
        "message": "Interaction deleted successfully",
        "id": interaction_id,
    }