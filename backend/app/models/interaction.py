
from datetime import datetime, timezone, date
from app.extensions import db


class Interaction(db.Model):
    __tablename__ = "interactions"

    id = db.Column(db.Integer, primary_key=True)

    # The organization involved
    partner_id = db.Column(
        db.Integer,
        db.ForeignKey("partners.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    # Optional contact person
    partner_contact_id = db.Column(
        db.Integer,
        db.ForeignKey("partner_contacts.id", ondelete="SET NULL"),
        nullable=True
    )

    # Department responsible for the interaction
    department_id = db.Column(
        db.Integer,
        db.ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False
    )

    # User who recorded the interaction
    created_by_user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )
    # User who actually performed the interaction
    performed_by_user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    # Preserve the actor's identity if their account is deleted
    actor_name_snapshot = db.Column(db.String(150))

    interaction_type = db.Column(db.String(50), nullable=False)
    subject = db.Column(db.String(200), nullable=False)
    notes = db.Column(db.Text)

    interaction_date = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    next_follow_up = db.Column(db.Date)

    outcome = db.Column(db.String(100))

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<Interaction {self.id}: {self.subject}>"
