
from datetime import datetime, timezone
from app.extensions import db


class TargetListItem(db.Model):
    __tablename__ = "target_list_items"

    __table_args__ = (
        db.UniqueConstraint(
            "target_list_id",
            "partner_id",
            name="uq_target_list_partner"
        ),
    )

    id = db.Column(db.Integer, primary_key=True)

    target_list_id = db.Column(
        db.Integer,
        db.ForeignKey("target_lists.id", ondelete="CASCADE"),
        nullable=False
    )

    partner_id = db.Column(
        db.Integer,
        db.ForeignKey("partners.id", ondelete="RESTRICT"),
        nullable=False
    )

    status = db.Column(
        db.String(50),
        default="not_contacted",
        nullable=False
    )

    priority = db.Column(
        db.String(20),
        default="medium",
        nullable=False
    )

    notes = db.Column(db.Text)

    added_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return (
            f"<TargetListItem "
            f"list={self.target_list_id} "
            f"partner={self.partner_id}>"
        )
