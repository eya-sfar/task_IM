
from sqlalchemy import select, func

from app.extensions import db
from app.models.partner import Partner
from app.models.contact import Contact, PartnerContact


def serialize_contact(contact, link):
    return {
        "id": contact.id,
        "full_name": contact.full_name,
        "email": contact.email,
        "phone": contact.phone,
        "linkedin_url": contact.linkedin_url,
        "notes": contact.notes,
        "job_title": link.job_title,
        "relationship_type": link.relationship_type,
        "is_primary": link.is_primary,
        "partner_contact_id": link.id,
    }


def get_partner_contacts(partner_id):
    partner = db.session.get(Partner, partner_id)

    if partner is None or partner.status == "archived":
        raise LookupError("Partner not found")

    links = db.session.scalars(
        select(PartnerContact)
        .where(PartnerContact.partner_id == partner_id)
        .order_by(PartnerContact.id)
    ).all()

    return [
        serialize_contact(link.contact, link)
        for link in links
    ]


def add_partner_contact(partner_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")

    partner = db.session.get(Partner, partner_id)

    if partner is None or partner.status == "archived":
        raise LookupError("Partner not found")

    full_name = data.get("full_name")

    if not isinstance(full_name, str) or not full_name.strip():
        raise ValueError("Contact full name is required")

    email = data.get("email")
    if email is not None:
        if not isinstance(email, str):
            raise ValueError("Email must be a string")
        email = email.strip() or None

    # Reuse an existing contact with the same email, if available.
    contact = None

    if email:
        contact = db.session.scalar(
            select(Contact).where(
                func.lower(Contact.email) == email.lower()
            )
        )

    if contact is None:
        contact = Contact(
            full_name=full_name.strip(),
            email=email,
            phone=data.get("phone"),
            linkedin_url=data.get("linkedin_url"),
            notes=data.get("notes"),
        )
        db.session.add(contact)
        db.session.flush()

    existing_link = db.session.scalar(
        select(PartnerContact).where(
            PartnerContact.partner_id == partner_id,
            PartnerContact.contact_id == contact.id
        )
    )

    if existing_link:
        raise ValueError(
            "This contact is already associated with this partner"
        )

    link = PartnerContact(
        partner_id=partner_id,
        contact_id=contact.id,
        job_title=data.get("job_title"),
        relationship_type=data.get(
            "relationship_type", "employee"
        ),
        is_primary=data.get("is_primary", False),
    )

    db.session.add(link)
    db.session.commit()

    return serialize_contact(contact, link)


def update_contact(contact_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")

    contact = db.session.get(Contact, contact_id)

    if contact is None:
        raise LookupError("Contact not found")

    allowed_fields = {
        "full_name",
        "email",
        "phone",
        "linkedin_url",
        "notes",
    }

    for key, value in data.items():
        if key not in allowed_fields:
            continue

        if isinstance(value, str):
            value = value.strip()

        setattr(contact, key, value)

    if not contact.full_name:
        raise ValueError("Contact full name cannot be empty")

    db.session.commit()

    return {
        "id": contact.id,
        "full_name": contact.full_name,
        "email": contact.email,
        "phone": contact.phone,
        "linkedin_url": contact.linkedin_url,
        "notes": contact.notes,
    }


def remove_partner_contact(partner_id, contact_id):
    link = db.session.scalar(
        select(PartnerContact).where(
            PartnerContact.partner_id == partner_id,
            PartnerContact.contact_id == contact_id
        )
    )

    if link is None:
        raise LookupError("Partner contact association not found")

    db.session.delete(link)
    db.session.commit()

    return {"message": "Contact association removed successfully"}
