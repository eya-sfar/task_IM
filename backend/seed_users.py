
from app import create_app
from app.extensions import db
from app.models.user import User
from werkzeug.security import generate_password_hash


app = create_app()

members = [
    {
        "full_name": "Eya Sfar",
        "email": "eya.test@partner360.com",
        "password": "Test123!",
        "department_id": 5,
        "role": "member",
    },
    {
        "full_name": "Ahmed Ben Ali",
        "email": "ahmed.test@partner360.com",
        "password": "Test123!",
        "department_id": 5,
        "role": "member",
    },
    {
        "full_name": "Sara Trabelsi",
        "email": "sara.test@partner360.com",
        "password": "Test123!",
        "department_id": 5,
        "role": "member",
    },
]

with app.app_context():
    for member in members:
        existing_user = db.session.query(User).filter_by(
            email=member["email"]
        ).first()

        if existing_user:
            print(f"Already exists: {member['email']}")
            continue

        user = User(
            full_name=member["full_name"],
            email=member["email"],
            password_hash=generate_password_hash(member["password"]),
            department_id=member["department_id"],
            role=member["role"],
            is_active=True,
        )

        db.session.add(user)

    db.session.commit()
    print("Members inserted successfully!")
