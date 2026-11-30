
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.services.collaboration_service import (
    get_all_collaborations,
    get_partner_collaborations,
    get_collaboration_by_id,
    create_collaboration,
    update_collaboration,
    update_collaboration_status
)

collaborations_bp = Blueprint("collaborations", __name__)


# GET: List collaborations for a partner
@collaborations_bp.route(
    "/partners/<int:partner_id>/collaborations",
    methods=["GET"]
)
@jwt_required()
def list_partner_collaborations(partner_id):
    try:
        collaborations = get_partner_collaborations(partner_id)

        return jsonify({
            "status": "success",
            "count": len(collaborations),
            "collaborations": collaborations
        }), 200

    except LookupError as error:
        return jsonify({"status": "error", "message": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# POST: Create a collaboration
@collaborations_bp.route(
    "/partners/<int:partner_id>/collaborations",
    methods=["POST"]
)
@jwt_required()
def create_partner_collaboration(partner_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        # The authenticated member is always the creator.
        data = data.copy()
        data["created_by_user_id"] = int(get_jwt_identity())

        collaboration = create_collaboration(partner_id, data)

        return jsonify({
            "status": "success",
            "message": "Collaboration created successfully.",
            "collaboration": collaboration
        }), 201

    except LookupError as error:
        db.session.rollback()
        return jsonify({"status": "error", "message": str(error)}), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({"status": "error", "message": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# GET: Get one collaboration
@collaborations_bp.route(
    "/collaborations/<int:collaboration_id>",
    methods=["GET"]
)
@jwt_required()
def get_one_collaboration(collaboration_id):
    try:
        collaboration = get_collaboration_by_id(collaboration_id)

        return jsonify({
            "status": "success",
            "collaboration": collaboration
        }), 200

    except LookupError as error:
        return jsonify({"status": "error", "message": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# PUT: Update collaboration information
@collaborations_bp.route(
    "/collaborations/<int:collaboration_id>",
    methods=["PUT"]
)
@jwt_required()
def edit_collaboration(collaboration_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        collaboration = update_collaboration(collaboration_id, data)

        return jsonify({
            "status": "success",
            "message": "Collaboration updated successfully.",
            "collaboration": collaboration
        }), 200

    except LookupError as error:
        db.session.rollback()
        return jsonify({"status": "error", "message": str(error)}), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({"status": "error", "message": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# PATCH: Update collaboration status
@collaborations_bp.route(
    "/collaborations/<int:collaboration_id>/status",
    methods=["PATCH"]
)
@jwt_required()
def change_collaboration_status(collaboration_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        new_status = data.get("status")

        if not new_status:
            raise ValueError("status is required.")

        collaboration = update_collaboration_status(
            collaboration_id,
            new_status
        )

        return jsonify({
            "status": "success",
            "message": "Collaboration status updated successfully.",
            "collaboration": collaboration
        }), 200

    except LookupError as error:
        db.session.rollback()
        return jsonify({"status": "error", "message": str(error)}), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({"status": "error", "message": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# GET: List all collaborations
@collaborations_bp.route(
    "/collaborations",
    methods=["GET"]
)
@jwt_required()
def list_all_collaborations():
    try:
        collaborations = get_all_collaborations()

        return jsonify({
            "status": "success",
            "count": len(collaborations),
            "collaborations": collaborations
        }), 200

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500
