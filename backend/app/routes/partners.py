
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError
from flask_jwt_extended import jwt_required

from app.extensions import db

from app.services.partner_service import (
    get_partners,
    get_partner_by_id,
    create_partner,
    update_partner,
    archive_partner,
)

partners_bp = Blueprint("partners", __name__)


# GET: List partners
@partners_bp.route("/partners", methods=["GET"])
@jwt_required()
def list_partners():
    try:
        search = request.args.get("search", "").strip()

        page = request.args.get("page", 1, type=int)
        per_page = request.args.get("per_page", 20, type=int)

        if page < 1 or per_page < 1 or per_page > 100:
            return jsonify({"error": "Invalid pagination parameters"}), 400

        result = get_partners(search, page, per_page)
        return jsonify(result), 200

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# GET: Retrieve one partner
@partners_bp.route("/partners/<int:partner_id>", methods=["GET"])
@jwt_required()
def retrieve_partner(partner_id):
    try:
        return jsonify(get_partner_by_id(partner_id)), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# POST: Create a partner
@partners_bp.route("/partners", methods=["POST"])
@jwt_required()
def add_partner():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Request body must be a JSON object"}), 400

        partner = create_partner(data)
        return jsonify(partner), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# PUT: Update a partner
@partners_bp.route("/partners/<int:partner_id>", methods=["PUT"])
@jwt_required()
def edit_partner(partner_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Request body must be a JSON object"}), 400

        partner = update_partner(partner_id, data)
        return jsonify(partner), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


# DELETE: Archive a partner
@partners_bp.route("/partners/<int:partner_id>", methods=["DELETE"])
@jwt_required()
def delete_partner(partner_id):
    try:
        result = archive_partner(partner_id)
        return jsonify(result), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
