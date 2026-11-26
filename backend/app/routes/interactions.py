
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.services.interaction_service import (
    get_partner_interactions,
    create_interaction,
    update_interaction,
)

interactions_bp = Blueprint("interactions", __name__)


@interactions_bp.route(
    "/partners/<int:partner_id>/interactions",
    methods=["GET"]
)
def list_interactions(partner_id):
    try:
        result = get_partner_interactions(partner_id)
        return jsonify(result), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


@interactions_bp.route(
    "/partners/<int:partner_id>/interactions",
    methods=["POST"]
)
def add_interaction(partner_id):
    try:
        result = create_interaction(
            partner_id,
            request.get_json(silent=True)
        )
        return jsonify(result), 201

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


@interactions_bp.route(
    "/interactions/<int:interaction_id>",
    methods=["PUT"]
)
def edit_interaction(interaction_id):
    try:
        result = update_interaction(
            interaction_id,
            request.get_json(silent=True)
        )
        return jsonify(result), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
