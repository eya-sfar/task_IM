
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError

from app.services.partner_service import (
    get_partners,
    get_partner_by_id,
    create_partner,
    update_partner,
    archive_partner,
)

partners_bp = Blueprint("partners", __name__)


@partners_bp.route("/partners", methods=["GET"])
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
        return jsonify({"error": "Database operation failed"}), 500


@partners_bp.route("/partners/<int:partner_id>", methods=["GET"])
def retrieve_partner(partner_id):
    try:
        return jsonify(get_partner_by_id(partner_id)), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        return jsonify({"error": "Database operation failed"}), 500


@partners_bp.route("/partners", methods=["POST"])
def add_partner():
    try:
        partner = create_partner(request.get_json(silent=True))
        return jsonify(partner), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        from app.extensions import db
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


@partners_bp.route("/partners/<int:partner_id>", methods=["PUT"])
def edit_partner(partner_id):
    try:
        partner = update_partner(
            partner_id,
            request.get_json(silent=True)
        )
        return jsonify(partner), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        from app.extensions import db
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500


@partners_bp.route("/partners/<int:partner_id>", methods=["DELETE"])
def delete_partner(partner_id):
    try:
        result = archive_partner(partner_id)
        return jsonify(result), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        from app.extensions import db
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
