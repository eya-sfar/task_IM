
from sqlalchemy import select, func
from app.extensions import db
from app.models.partner import Partner


ALLOWED_FIELDS = {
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
    "description",
    "status",
}


def serialize_partner(partner):
    return {
        "id": partner.id,
        "name": partner.name,
        "legal_name": partner.legal_name,
        "partner_type": partner.partner_type,
        "industry": partner.industry,
        "website": partner.website,
        "email": partner.email,
        "phone": partner.phone,
        "address": partner.address,
        "city": partner.city,
        "country": partner.country,
        "description": partner.description,
        "status": partner.status,
        "created_at": partner.created_at.isoformat(),
        "updated_at": partner.updated_at.isoformat(),
    }


def get_partners(search=None, page=1, per_page=20):
    statement = select(Partner).where(Partner.status != "archived")

    if search:
        search_term = f"%{search.strip()}%"
        statement = statement.where(
            Partner.name.ilike(search_term)
            | Partner.industry.ilike(search_term)
            | Partner.city.ilike(search_term)
        )

    statement = statement.order_by(Partner.created_at.desc())

    pagination = db.paginate(
        statement,
        page=page,
        per_page=per_page,
        error_out=False,
    )

    return {
        "items": [serialize_partner(p) for p in pagination.items],
        "pagination": {
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total": pagination.total,
            "pages": pagination.pages,
        },
    }


def get_partner_by_id(partner_id):
    partner = db.session.get(Partner, partner_id)

    if partner is None or partner.status == "archived":
        raise LookupError("Partner not found")

    return serialize_partner(partner)


def create_partner(data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")

    name = data.get("name")
    partner_type = data.get("partner_type")

    if not isinstance(name, str) or not name.strip():
        raise ValueError("Partner name is required")

    if not isinstance(partner_type, str) or not partner_type.strip():
        raise ValueError("Partner type is required")

    cleaned_data = {
        key: value.strip() if isinstance(value, str) else value
        for key, value in data.items()
        if key in ALLOWED_FIELDS
    }

    cleaned_data["name"] = name.strip()
    cleaned_data["partner_type"] = partner_type.strip()

    existing = db.session.scalar(
        select(Partner).where(
            func.lower(Partner.name) == name.strip().lower(),
            Partner.status != "archived",
        )
    )

    if existing:
        raise ValueError(
            f"A partner named '{existing.name}' already exists"
        )

    partner = Partner(**cleaned_data)

    db.session.add(partner)
    db.session.commit()

    return serialize_partner(partner)


def update_partner(partner_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object")

    partner = db.session.get(Partner, partner_id)

    if partner is None or partner.status == "archived":
        raise LookupError("Partner not found")

    updates = {
        key: value.strip() if isinstance(value, str) else value
        for key, value in data.items()
        if key in ALLOWED_FIELDS
    }

    if "name" in updates:
        if not updates["name"]:
            raise ValueError("Partner name cannot be empty")

        existing = db.session.scalar(
            select(Partner).where(
                func.lower(Partner.name) == updates["name"].lower(),
                Partner.id != partner_id,
                Partner.status != "archived",
            )
        )

        if existing:
            raise ValueError(
                f"A partner named '{existing.name}' already exists"
            )

    if "partner_type" in updates and not updates["partner_type"]:
        raise ValueError("Partner type cannot be empty")

    for key, value in updates.items():
        setattr(partner, key, value)

    db.session.commit()

    return serialize_partner(partner)


def archive_partner(partner_id):
    partner = db.session.get(Partner, partner_id)

    if partner is None or partner.status == "archived":
        raise LookupError("Partner not found")

    partner.status = "archived"
    db.session.commit()

    return {"message": "Partner archived successfully"}
