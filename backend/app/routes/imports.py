
from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.services.import_service import (
    import_partners_from_excel,
    get_import_batch,
    get_import_batch_rows
)

imports_bp = Blueprint("imports", __name__)


@imports_bp.route("/imports/partners", methods=["POST"])
def import_partners():

    uploaded_file = request.files.get("file")

    if not uploaded_file or not uploaded_file.filename:
        return jsonify({
            "error": "Please provide an Excel file."
        }), 400

    try:
        result = import_partners_from_excel(
            file=uploaded_file.stream,
            filename=uploaded_file.filename,
            source_name=request.form.get("source_name"),
            source_description=request.form.get("source_description"),
            created_by_user_id=(
                int(request.form["created_by_user_id"])
                if request.form.get("created_by_user_id")
                else None
            )
        )

        return jsonify({
            "message": "Excel import completed successfully.",
            "data": result
        }), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({
            "error": "Database error during import."
        }), 500


@imports_bp.route("/imports/<int:batch_id>", methods=["GET"])
def get_import_details(batch_id):

    try:
        result = get_import_batch(batch_id)

        return jsonify({
            "data": result
        }), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404


@imports_bp.route("/imports/<int:batch_id>/rows", methods=["GET"])
def get_import_rows(batch_id):

    try:
        result = get_import_batch_rows(batch_id)

        return jsonify({
            "data": result
        }), 200

    except LookupError as error:
        return jsonify({"error": str(error)}), 404
