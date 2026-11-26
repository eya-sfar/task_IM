
from datetime import datetime, timezone

from sqlalchemy import select

from app.extensions import db
from app.models.target_list import TargetList
from app.models.target_list_item import TargetListItem
from app.models.partner import Partner
from app.models.department import Department
from app.models.user import User


ALLOWED_LIST_STATUSES = {
    "active",
    "completed",
    "archived"
}

ALLOWED_ITEM_STATUSES = {
    "not_contacted",
    "contacted",
    "interested",
    "not_interested",
    "converted"
}

ALLOWED_PRIORITIES = {
    "low",
    "medium",
    "high"
}


# --------------------------------------------------
# SERIALIZATION
# --------------------------------------------------

def serialize_target_list(target_list):
    return {
        "id": target_list.id,
        "department_id": target_list.department_id,
        "created_by_user_id": target_list.created_by_user_id,
        "name": target_list.name,
        "objective": target_list.objective,
        "status": target_list.status,
        "created_at": target_list.created_at.isoformat(),
        "updated_at": target_list.updated_at.isoformat()
    }


def serialize_target_list_item(item):
    partner = db.session.get(Partner, item.partner_id)

    return {
        "id": item.id,
        "target_list_id": item.target_list_id,
        "partner_id": item.partner_id,
        "partner_name": partner.name if partner else None,
        "partner_status": partner.status if partner else None,
        "status": item.status,
        "priority": item.priority,
        "notes": item.notes,
        "added_at": item.added_at.isoformat()
    }


# --------------------------------------------------
# TARGET LIST OPERATIONS
# --------------------------------------------------

def get_department_target_lists(department_id):
    department = db.session.get(Department, department_id)

    if not department:
        raise LookupError("Department not found.")

    statement = (
        select(TargetList)
        .where(TargetList.department_id == department_id)
        .order_by(TargetList.created_at.desc())
    )

    lists = db.session.execute(statement).scalars().all()

    return [
        serialize_target_list(target_list)
        for target_list in lists
    ]


def get_target_list_by_id(target_list_id):
    target_list = db.session.get(TargetList, target_list_id)

    if not target_list:
        raise LookupError("Target list not found.")

    return serialize_target_list(target_list)


def create_target_list(department_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    department = db.session.get(Department, department_id)

    if not department or not department.is_active:
        raise ValueError("Department not found or inactive.")

    name = data.get("name")

    if not isinstance(name, str) or not name.strip():
        raise ValueError("Target list name is required.")

    created_by_user_id = data.get("created_by_user_id")
    
    if created_by_user_id is not None:
        try:
            created_by_user_id = int(created_by_user_id)
        except (ValueError, TypeError):
            raise ValueError("created_by_user_id must be an integer.")

        user = db.session.get(User, created_by_user_id)

        if not user or not user.is_active:
            raise ValueError("User not found or inactive.")

    target_list = TargetList(
        department_id=department_id,
        created_by_user_id=created_by_user_id,
        name=name.strip(),
        objective=data.get("objective"),
        status="active"
    )

    db.session.add(target_list)
    db.session.commit()

    return serialize_target_list(target_list)


def update_target_list(target_list_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    target_list = db.session.get(TargetList, target_list_id)

    if not target_list:
        raise LookupError("Target list not found.")

    if target_list.status == "archived":
        raise ValueError("Cannot modify an archived target list.")

    if "name" in data:
        name = data["name"]

        if not isinstance(name, str) or not name.strip():
            raise ValueError("Target list name cannot be empty.")

        target_list.name = name.strip()

    if "objective" in data:
        target_list.objective = data["objective"]

    db.session.commit()

    return serialize_target_list(target_list)


def update_target_list_status(target_list_id, new_status):
    if new_status not in ALLOWED_LIST_STATUSES:
        raise ValueError("Invalid target list status.")

    target_list = db.session.get(TargetList, target_list_id)

    if not target_list:
        raise LookupError("Target list not found.")

    target_list.status = new_status

    db.session.commit()

    return serialize_target_list(target_list)


# --------------------------------------------------
# TARGET LIST ITEMS
# --------------------------------------------------

def get_target_list_items(target_list_id):
    target_list = db.session.get(TargetList, target_list_id)

    if not target_list:
        raise LookupError("Target list not found.")

    statement = (
        select(TargetListItem)
        .where(TargetListItem.target_list_id == target_list_id)
        .order_by(TargetListItem.added_at.desc())
    )

    items = db.session.execute(statement).scalars().all()

    return [
        serialize_target_list_item(item)
        for item in items
    ]


def add_partner_to_target_list(target_list_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    target_list = db.session.get(TargetList, target_list_id)

    if not target_list:
        raise LookupError("Target list not found.")

    if target_list.status != "active":
        raise ValueError("Cannot add partners to an inactive target list.")

    partner_id = data.get("partner_id")

    try:
        partner_id = int(partner_id)
    except (ValueError, TypeError):
        raise ValueError("A valid partner_id is required.")

    partner = db.session.get(Partner, partner_id)

    if not partner or partner.status == "archived":
        raise ValueError("Partner not found or archived.")

    existing = db.session.execute(
        select(TargetListItem).where(
            TargetListItem.target_list_id == target_list_id,
            TargetListItem.partner_id == partner_id
        )
    ).scalar_one_or_none()

    if existing:
        raise ValueError("Partner already exists in this target list.")

    status = data.get("status", "not_contacted")
    priority = data.get("priority", "medium")

    if status not in ALLOWED_ITEM_STATUSES:
        raise ValueError("Invalid target list item status.")

    if priority not in ALLOWED_PRIORITIES:
        raise ValueError("Invalid priority.")

    item = TargetListItem(
        target_list_id=target_list_id,
        partner_id=partner_id,
        status=status,
        priority=priority,
        notes=data.get("notes")
    )

    db.session.add(item)
    db.session.commit()

    return serialize_target_list_item(item)


def update_target_list_item(item_id, data):
    if not isinstance(data, dict):
        raise ValueError("Request body must be a JSON object.")

    item = db.session.get(TargetListItem, item_id)

    if not item:
        raise LookupError("Target list item not found.")

    target_list = db.session.get(TargetList, item.target_list_id)

    if target_list.status == "archived":
        raise ValueError("Cannot modify items in an archived target list.")

    if "status" in data:
        status = data["status"]

        if status not in ALLOWED_ITEM_STATUSES:
            raise ValueError("Invalid target list item status.")

        item.status = status

    if "priority" in data:
        priority = data["priority"]

        if priority not in ALLOWED_PRIORITIES:
            raise ValueError("Invalid priority.")

        item.priority = priority

    if "notes" in data:
        item.notes = data["notes"]

    db.session.commit()

    return serialize_target_list_item(item)


def remove_partner_from_target_list(target_list_id, partner_id):
    target_list = db.session.get(TargetList, target_list_id)

    if not target_list:
        raise LookupError("Target list not found.")

    item = db.session.execute(
        select(TargetListItem).where(
            TargetListItem.target_list_id == target_list_id,
            TargetListItem.partner_id == partner_id
        )
    ).scalar_one_or_none()

    if not item:
        raise LookupError("Partner not found in this target list.")

    db.session.delete(item)
    db.session.commit()

    return {
        "message": "Partner removed from target list successfully."
    }
