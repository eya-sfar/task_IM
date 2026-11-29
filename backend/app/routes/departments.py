
from flask import Blueprint, jsonify
from sqlalchemy import select

from app.extensions import db
from app.models.department import Department


departments_bp = Blueprint("departments", __name__)


@departments_bp.route("/departments", methods=["GET"])
def list_departments():
    departments = db.session.scalars(
        select(Department)
        .where(Department.is_active.is_(True))
        .order_by(Department.name.asc())
    ).all()

    result = [
        {
            "id": department.id,
            "name": department.name,
        }
        for department in departments
    ]

    return jsonify(result), 200
