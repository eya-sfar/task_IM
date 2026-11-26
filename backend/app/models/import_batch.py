
from datetime import datetime, timezone
from app.extensions import db


class ImportBatch(db.Model):
    __tablename__ = "import_batches"

    id = db.Column(db.Integer, primary_key=True)

    created_by_user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    original_filename = db.Column(db.String(255), nullable=False)

    source_name = db.Column(db.String(200))
    source_description = db.Column(db.Text)

    import_type = db.Column(
        db.String(50),
        default="partners",
        nullable=False
    )

    status = db.Column(
        db.String(50),
        default="pending",
        nullable=False
    )

    total_rows = db.Column(db.Integer, default=0, nullable=False)
    successful_rows = db.Column(db.Integer, default=0, nullable=False)
    failed_rows = db.Column(db.Integer, default=0, nullable=False)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<ImportBatch {self.original_filename}>"
