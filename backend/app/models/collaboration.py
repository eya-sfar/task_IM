
from datetime import datetime, timezone
from app.extensions import db


class Collaboration(db.Model):
    __tablename__ = "collaborations"

    id = db.Column(db.Integer, primary_key=True)

    partner_id = db.Column(
        db.Integer,
        db.ForeignKey("partners.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    department_id = db.Column(
        db.Integer,
        db.ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False
    )

    created_by_user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    creator_name_snapshot = db.Column(db.String(150))

    title = db.Column(db.String(200), nullable=False)

    collaboration_type = db.Column(db.String(100))

    status = db.Column(
        db.String(50),
        default="proposed",
        nullable=False
    )

    start_date = db.Column(db.Date)
    end_date = db.Column(db.Date)

    description = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<Collaboration {self.title}>"
