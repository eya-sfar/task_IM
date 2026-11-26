
from datetime import datetime, timezone

from app.extensions import db


class Partner(db.Model):

    __tablename__ = "partners"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    name = db.Column(
        db.String(200),
        nullable=False,
        index=True
    )

    legal_name = db.Column(
        db.String(250)
    )

    partner_type = db.Column(
        db.String(50),
        nullable=False
    )

    industry = db.Column(
        db.String(100)
    )

    website = db.Column(
        db.String(255)
    )

    email = db.Column(
        db.String(255)
    )

    phone = db.Column(
        db.String(30)
    )

    address = db.Column(
        db.Text
    )

    city = db.Column(
        db.String(100)
    )

    country = db.Column(
        db.String(100)
    )

    description = db.Column(
        db.Text
    )

    status = db.Column(
        db.String(50),
        default="prospect",
        nullable=False
    )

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

    # Relationships
    contact_links = db.relationship(
        "PartnerContact",
        back_populates="partner",
        cascade="all, delete-orphan"
    )

    department_links = db.relationship(
        "PartnerDepartment",
        back_populates="partner",
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Partner {self.name}>"

class PartnerDepartment(db.Model):

    __tablename__ = "partner_departments"

    __table_args__ = (
        db.UniqueConstraint(
            "partner_id",
            "department_id",
            name="uq_partner_department"
        ),
    )

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    partner_id = db.Column(
        db.Integer,
        db.ForeignKey("partners.id", ondelete="CASCADE"),
        nullable=False
    )

    department_id = db.Column(
        db.Integer,
        db.ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False
    )

    relationship_role = db.Column(
        db.String(100)
    )

    linked_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationships
    partner = db.relationship(
        "Partner",
        back_populates="department_links"
    )

    department = db.relationship(
        "Department",
        back_populates="partner_links"
    )

    def __repr__(self):
        return (
            f"<PartnerDepartment "
            f"partner={self.partner_id} "
            f"department={self.department_id}>"
        )
