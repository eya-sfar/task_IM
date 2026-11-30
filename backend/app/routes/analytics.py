
from datetime import date, timedelta

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models.partner import Partner
from app.models.collaboration import Collaboration
from app.models.interaction import Interaction
from app.models.department import Department
from app.models.user import User


analytics_bp = Blueprint("analytics", __name__)


def count_by_field(model, field, filters=None):
    """Return grouped counts for a model field."""

    query = db.session.query(
        field,
        func.count(model.id)
    )

    if filters:
        query = query.filter(*filters)

    rows = query.group_by(field).all()

    return [
        {
            "name": str(value) if value is not None else "Unknown",
            "count": count
        }
        for value, count in rows
    ]


@analytics_bp.route("/analytics/overview", methods=["GET"])
@jwt_required()
def get_analytics_overview():
    try:
        today = date.today()
        next_week = today + timedelta(days=7)

        # --------------------------------------------------
        # 1. PARTNERS
        # --------------------------------------------------

        active_partners_filter = Partner.status != "archived"

        total_partners = (
            db.session.query(func.count(Partner.id))
            .filter(active_partners_filter)
            .scalar() or 0
        )

        partners_by_status = count_by_field(
            Partner,
            Partner.status,
            [active_partners_filter]
        )

        partners_by_type = count_by_field(
            Partner,
            Partner.partner_type,
            [active_partners_filter]
        )

        partners_by_industry = count_by_field(
            Partner,
            Partner.industry,
            [active_partners_filter]
        )

        # --------------------------------------------------
        # 2. COLLABORATIONS
        # --------------------------------------------------

        total_collaborations = (
            db.session.query(func.count(Collaboration.id))
            .scalar() or 0
        )

        active_collaborations = (
            db.session.query(func.count(Collaboration.id))
            .filter(Collaboration.status == "active")
            .scalar() or 0
        )

        collaborations_by_status = count_by_field(
            Collaboration,
            Collaboration.status
        )

        collaborations_by_type = count_by_field(
            Collaboration,
            Collaboration.collaboration_type
        )

        collaborations_by_department = (
            db.session.query(
                Department.name,
                func.count(Collaboration.id)
            )
            .join(
                Collaboration,
                Collaboration.department_id == Department.id
            )
            .group_by(Department.id, Department.name)
            .all()
        )

        collaborations_by_department = [
            {
                "name": name,
                "count": count
            }
            for name, count in collaborations_by_department
        ]

        # --------------------------------------------------
        # 3. INTERACTIONS
        # --------------------------------------------------

        total_interactions = (
            db.session.query(func.count(Interaction.id))
            .scalar() or 0
        )

        interactions_by_type = count_by_field(
            Interaction,
            Interaction.interaction_type
        )

        interactions_by_department = (
            db.session.query(
                Department.name,
                func.count(Interaction.id)
            )
            .join(
                Interaction,
                Interaction.department_id == Department.id
            )
            .group_by(Department.id, Department.name)
            .all()
        )

        interactions_by_department = [
            {
                "name": name,
                "count": count
            }
            for name, count in interactions_by_department
        ]

        # --------------------------------------------------
        # 4. FOLLOW-UPS
        # --------------------------------------------------

        overdue_follow_ups = (
            db.session.query(func.count(Interaction.id))
            .filter(
                Interaction.next_follow_up.isnot(None),
                Interaction.next_follow_up < today
            )
            .scalar() or 0
        )

        follow_ups_today = (
            db.session.query(func.count(Interaction.id))
            .filter(Interaction.next_follow_up == today)
            .scalar() or 0
        )

        upcoming_follow_ups = (
            db.session.query(func.count(Interaction.id))
            .filter(
                Interaction.next_follow_up > today,
                Interaction.next_follow_up <= next_week
            )
            .scalar() or 0
        )

        # --------------------------------------------------
        # 5. MEMBER ACTIVITY
        # --------------------------------------------------

        member_activity_rows = (
            db.session.query(
                User.id,
                User.full_name,
                func.count(Interaction.id)
            )
            .outerjoin(
                Interaction,
                Interaction.performed_by_user_id == User.id
            )
            .group_by(User.id, User.full_name)
            .order_by(func.count(Interaction.id).desc())
            .all()
        )

        member_activity = [
            {
                "user_id": user_id,
                "name": full_name,
                "count": count
            }
            for user_id, full_name, count in member_activity_rows
        ]

        unattributed_interactions = (
            db.session.query(func.count(Interaction.id))
            .filter(Interaction.performed_by_user_id.is_(None))
            .scalar() or 0
        )

        # --------------------------------------------------
        # 6. MONTHLY INTERACTIONS - LAST 6 MONTHS
        # --------------------------------------------------

        current_month = today.replace(day=1)

        month_starts = []

        for offset in range(5, -1, -1):
            month_number = current_month.month - offset
            year = current_month.year

            while month_number <= 0:
                month_number += 12
                year -= 1

            month_starts.append(date(year, month_number, 1))

        start_date = month_starts[0]

        monthly_rows = (
            db.session.query(
                func.extract(
                    "year",
                    Interaction.interaction_date
                ),
                func.extract(
                    "month",
                    Interaction.interaction_date
                ),
                func.count(Interaction.id)
            )
            .filter(
                Interaction.interaction_date >= start_date
            )
            .group_by(
                func.extract("year", Interaction.interaction_date),
                func.extract("month", Interaction.interaction_date)
            )
            .all()
        )

        monthly_counts = {
            (int(year), int(month)): count
            for year, month, count in monthly_rows
        }

        monthly_interactions = []

        for month_start in month_starts:
            key = (month_start.year, month_start.month)

            monthly_interactions.append({
                "month": month_start.strftime("%Y-%m"),
                "count": monthly_counts.get(key, 0)
            })

        # --------------------------------------------------
        # RESPONSE
        # --------------------------------------------------

        return jsonify({
            "status": "success",

            "overview": {
                "total_partners": total_partners,
                "total_collaborations": total_collaborations,
                "active_collaborations": active_collaborations,
                "total_interactions": total_interactions
            },

            "partners": {
                "by_status": partners_by_status,
                "by_type": partners_by_type,
                "by_industry": partners_by_industry
            },

            "collaborations": {
                "by_status": collaborations_by_status,
                "by_type": collaborations_by_type,
                "by_department": collaborations_by_department
            },

            "interactions": {
                "by_type": interactions_by_type,
                "by_department": interactions_by_department,
                "monthly": monthly_interactions
            },

            "follow_ups": {
                "overdue": overdue_follow_ups,
                "today": follow_ups_today,
                "upcoming_7_days": upcoming_follow_ups
            },

            "member_activity": {
                "members": member_activity,
                "unattributed": unattributed_interactions
            }
        }), 200

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to calculate analytics."
        }), 500
