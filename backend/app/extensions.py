
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate

# Initialize extensions independently
# of the Flask application.

db = SQLAlchemy()
migrate = Migrate()
