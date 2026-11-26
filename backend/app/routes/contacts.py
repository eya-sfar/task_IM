
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.services.contact_service import (
    get_partner_contacts,
    add_partner_contact,
    update_contact,
    remove_partner_contact,
)

contacts_bp = Blueprint("contacts", __name__)


@contacts_bp.route(
    "/partners/<int:partner_id>/contacts",
    methods=["GET"]
)
def list_contacts(partner_id):
    try:
        return jsonify(get_partner_contacts(partner_id)), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        return jsonify({"error": "Database operation failed"}), 500


@contacts_bp.route(
    "/partners/<int:partner_id>/contacts",
    methods=["POST"]
)
def create_contact(partner_id):
    try:
        result = add_partner_contact(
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


@contacts_bp.route("/contacts/<int:contact_id>", methods=["PUT"])
def edit_contact(contact_id):
    try:
        result = update_contact(
            contact_id,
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


@contacts_bp.route(
    "/partners/<int:partner_id>/contacts/<int:contact_id>",
    methods=["DELETE"]
)
def delete_contact_association(partner_id, contact_id):
    try:
        result = remove_partner_contact(partner_id, contact_id)
        return jsonify(result), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Database operation failed"}), 500
