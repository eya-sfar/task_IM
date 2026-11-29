
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.services.interaction_service import (
    get_partner_interactions,
    create_interaction,
    update_interaction,
    delete_interaction,
)

interactions_bp = Blueprint("interactions", __name__)


@interactions_bp.route(
    "/partners/<int:partner_id>/interactions",
    methods=["GET"]
)
@jwt_required()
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
@jwt_required()
def add_interaction(partner_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Request body must be a JSON object"}), 400

        # The authenticated member is always the creator.
        data = data.copy()
        data["created_by_user_id"] = int(get_jwt_identity())

        result = create_interaction(partner_id, data)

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
@jwt_required()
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


@interactions_bp.route(
    "/interactions/<int:interaction_id>",
    methods=["DELETE"]
)
@jwt_required()
def remove_interaction(interaction_id):
    try:
        result = delete_interaction(interaction_id)
        return jsonify(result), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
