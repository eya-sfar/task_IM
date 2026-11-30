
from flask import Flask
from flask_cors import CORS

from config import Config
from app.extensions import db, migrate , jwt




def create_app():

    app = Flask(__name__)
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173"
                ]
            }
        }
    )

    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)

    # Register all database models
    from app import models

    migrate.init_app(app, db)


    from app.routes.health import health_bp
    from app.routes.partners import partners_bp
    from app.routes.contacts import contacts_bp
    from app.routes.interactions import interactions_bp 
    from app.routes.collaboration import collaborations_bp
    from app.routes.target_lists import target_lists_bp
    from app.routes.imports import imports_bp
    from app.routes.users import users_bp
    from app.routes.departments  import departments_bp
    from app.routes.auth import auth_bp
    from app.routes.analytics import analytics_bp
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
