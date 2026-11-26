
from flask import Flask

from config import Config
from app.extensions import db, migrate




def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)

    db.init_app(app)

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
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(partners_bp, url_prefix="/api")
    app.register_blueprint(contacts_bp, url_prefix="/api")
    app.register_blueprint(interactions_bp, url_prefix="/api")
    app.register_blueprint(collaborations_bp, url_prefix="/api")
    app.register_blueprint(target_lists_bp, url_prefix="/api")
    app.register_blueprint(imports_bp, url_prefix="/api")

    return app
