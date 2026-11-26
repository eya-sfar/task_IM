
from flask import Blueprint, jsonify
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db

health_bp = Blueprint("health", __name__)


@health_bp.route("/health", methods=["GET"])
def health_check():

    try:
        # Test the connection to PostgreSQL
        db.session.execute(text("SELECT 1"))

        return jsonify({
            "status": "success",
            "application": "Partner360",
            "database": "connected",
            "message": "Partner360 API is running!"
        }), 200

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "application": "Partner360",
            "database": "disconnected",
            "message": "Database connection failed"
        }), 503
