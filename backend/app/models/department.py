
from datetime import datetime, timezone

from app.extensions import db


class Department(db.Model):

    __tablename__ = "departments"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    name = db.Column(
        db.String(100),
        nullable=False,
        unique=True
    )

    code = db.Column(
        db.String(20),
        nullable=False,
        unique=True
    )

    is_active = db.Column(
        db.Boolean,
        default=True,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=db.func.now(),
        nullable=False
    )
    

    # Relationships
    users = db.relationship(
        "User",
        back_populates="department"
    )

    partner_links = db.relationship(
        "PartnerDepartment",
        back_populates="department",
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Department {self.code}>"
