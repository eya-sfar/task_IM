
import os

from flask import Flask
from flask_cors import CORS

from config import Config
from app.extensions import db, migrate, jwt


def create_app():

    app = Flask(__name__)

    # CORS configuration
    allowed_origins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]

    frontend_url = os.getenv("FRONTEND_URL")

    if frontend_url:
        allowed_origins.append(frontend_url.rstrip("/"))

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": allowed_origins
            }
        }
    )

    # Application configuration
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)

    # Register all database models
    from app import models

    migrate.init_app(app, db)

    # Import routes
    from app.routes.health import health_bp
    from app.routes.partners import partners_bp
    from app.routes.contacts import contacts_bp
    from app.routes.interactions import interactions_bp
    from app.routes.collaboration import collaborations_bp
    from app.routes.target_lists import target_lists_bp
    from app.routes.imports import imports_bp
    from app.routes.users import users_bp
    from app.routes.departments import departments_bp
    from app.routes.auth import auth_bp
    from app.routes.analytics import analytics_bp

    # Register blueprints
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(partners_bp, url_prefix="/api")
    app.register_blueprint(contacts_bp, url_prefix="/api")
    app.register_blueprint(interactions_bp, url_prefix="/api")
    app.register_blueprint(collaborations_bp, url_prefix="/api")
    app.register_blueprint(target_lists_bp, url_prefix="/api")
    app.register_blueprint(imports_bp, url_prefix="/api")
    app.register_blueprint(users_bp, url_prefix="/api")
    app.register_blueprint(departments_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(analytics_bp, url_prefix="/api")

    return app
