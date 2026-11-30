
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db

from app.services.target_list_service import (
    get_department_target_lists,
    get_target_list_by_id,
    create_target_list,
    update_target_list,
    update_target_list_status,
    get_target_list_items,
    add_partner_to_target_list,
    update_target_list_item,
    remove_partner_from_target_list
)

target_lists_bp = Blueprint("target_lists", __name__)


# --------------------------------------------------
# TARGET LIST ROUTES
# --------------------------------------------------

# GET: List target lists of a department
@target_lists_bp.route(
    "/departments/<int:department_id>/target-lists",
    methods=["GET"]
)
@jwt_required()
def list_department_target_lists(department_id):
    try:
        lists = get_department_target_lists(department_id)

        return jsonify({
            "status": "success",
            "count": len(lists),
            "target_lists": lists
        }), 200

    except LookupError as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# POST: Create a target list
@target_lists_bp.route(
    "/departments/<int:department_id>/target-lists",
    methods=["POST"]
)
@jwt_required()
def create_department_target_list(department_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        # Never trust the creator ID sent by the frontend.
        data = data.copy()
        data["created_by_user_id"] = int(get_jwt_identity())

        target_list = create_target_list(department_id, data)

        return jsonify({
            "status": "success",
            "message": "Target list created successfully.",
            "target_list": target_list
        }), 201

    except LookupError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# GET: Get one target list
@target_lists_bp.route(
    "/target-lists/<int:target_list_id>",
    methods=["GET"]
)
@jwt_required()
def get_one_target_list(target_list_id):
    try:
        target_list = get_target_list_by_id(target_list_id)

        return jsonify({
            "status": "success",
            "target_list": target_list
        }), 200

    except LookupError as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# PUT: Update a target list
@target_lists_bp.route(
    "/target-lists/<int:target_list_id>",
    methods=["PUT"]
)
@jwt_required()
def edit_target_list(target_list_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        target_list = update_target_list(target_list_id, data)

        return jsonify({
            "status": "success",
            "message": "Target list updated successfully.",
            "target_list": target_list
        }), 200

    except LookupError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# PATCH: Update target list status
@target_lists_bp.route(
    "/target-lists/<int:target_list_id>/status",
    methods=["PATCH"]
)
@jwt_required()
def change_target_list_status(target_list_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        new_status = data.get("status")

        if not new_status:
            raise ValueError("status is required.")

        target_list = update_target_list_status(
            target_list_id,
            new_status
        )

        return jsonify({
            "status": "success",
            "message": "Target list status updated successfully.",
            "target_list": target_list
        }), 200

    except LookupError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# --------------------------------------------------
# TARGET LIST ITEM ROUTES
# --------------------------------------------------

# GET: List partners in a target list
@target_lists_bp.route(
    "/target-lists/<int:target_list_id>/items",
    methods=["GET"]
)
@jwt_required()
def list_target_list_items(target_list_id):
    try:
        items = get_target_list_items(target_list_id)

        return jsonify({
            "status": "success",
            "count": len(items),
            "items": items
        }), 200

    except LookupError as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# POST: Add partner to a target list
@target_lists_bp.route(
    "/target-lists/<int:target_list_id>/items",
    methods=["POST"]
)
@jwt_required()
def add_target_list_item(target_list_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        item = add_partner_to_target_list(target_list_id, data)

        return jsonify({
            "status": "success",
            "message": "Partner added to target list successfully.",
            "item": item
        }), 201

    except LookupError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# PATCH: Update target list item
@target_lists_bp.route(
    "/target-list-items/<int:item_id>",
    methods=["PATCH"]
)
@jwt_required()
def edit_target_list_item(item_id):
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValueError("Request body must be a JSON object.")

        item = update_target_list_item(item_id, data)

        return jsonify({
            "status": "success",
            "message": "Target list item updated successfully.",
            "item": item
        }), 200

    except LookupError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except ValueError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500


# DELETE: Remove partner from a target list
@target_lists_bp.route(
    "/target-lists/<int:target_list_id>/items/<int:partner_id>",
    methods=["DELETE"]
)
@jwt_required()
def delete_target_list_item(target_list_id, partner_id):
    try:
        result = remove_partner_from_target_list(
            target_list_id,
            partner_id
        )

        return jsonify({
            "status": "success",
            **result
        }), 200

    except LookupError as error:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Database error."
        }), 500
