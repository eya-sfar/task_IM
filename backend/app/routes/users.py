
from flask import Blueprint, jsonify
from sqlalchemy import select

from app.extensions import db
from app.models.user import User


users_bp = Blueprint("users", __name__)


@users_bp.route("/users", methods=["GET"])
def list_users():
    users = db.session.scalars(
        select(User)
        .where(User.is_active.is_(True))
        .order_by(User.full_name.asc())
    ).all()

    result = [
        {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "department_id": user.department_id,
            "role": user.role,
        }
        for user in users
    ]

    return jsonify(result), 200
