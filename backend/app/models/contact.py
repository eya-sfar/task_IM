
from datetime import datetime, timezone

from app.extensions import db


class Contact(db.Model):

    __tablename__ = "contacts"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    full_name = db.Column(
        db.String(150),
        nullable=False,
        index=True
    )

    email = db.Column(
        db.String(255),
        index=True
    )

    phone = db.Column(
        db.String(30)
    )

    linkedin_url = db.Column(
        db.String(255)
    )

    notes = db.Column(
        db.Text
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationships
    partner_links = db.relationship(
        "PartnerContact",
        back_populates="contact",
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Contact {self.full_name}>"

class PartnerContact(db.Model):

    __tablename__ = "partner_contacts"

    __table_args__ = (
        db.UniqueConstraint(
            "partner_id",
            "contact_id",
            name="uq_partner_contact"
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

    contact_id = db.Column(
        db.Integer,
        db.ForeignKey("contacts.id", ondelete="CASCADE"),
        nullable=False
    )

    job_title = db.Column(
        db.String(150)
    )

    relationship_type = db.Column(
        db.String(50),
        default="employee"
    )

    is_primary = db.Column(
        db.Boolean,
        default=False,
        nullable=False
    )

    # Relationships
    partner = db.relationship(
        "Partner",
        back_populates="contact_links"
    )

    contact = db.relationship(
        "Contact",
        back_populates="partner_links"
    )

    def __repr__(self):
        return (
            f"<PartnerContact "
            f"partner={self.partner_id} "
            f"contact={self.contact_id}>"
        )
