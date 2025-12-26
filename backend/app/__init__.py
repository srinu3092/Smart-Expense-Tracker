from flask import Flask
from .config import Config
from .extensions import db, jwt, migrate, cors, swagger
from .auth import auth_bp

def create_app(test_config=None):
    app = Flask(__name__)
    
    if test_config:
        app.config.from_mapping(test_config)
    else:
        app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app)
    swagger.init_app(app)

    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    
    from .api.expenses import expenses_bp
    from .api.categories import categories_bp
    from .api.analytics import analytics_bp
    from .api.budgets import budgets_bp
    
    app.register_blueprint(expenses_bp, url_prefix='/api/expenses')
    app.register_blueprint(categories_bp, url_prefix='/api/categories')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(budgets_bp, url_prefix='/api/budgets')

    return app
