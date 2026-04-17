from flask import Flask
from flask_cors import CORS

from .config import Config
from .db import init_db
from .routes.reviews import reviews_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)
    init_db(app)
    app.register_blueprint(reviews_bp)

    @app.get("/health")
    def health():
        return {"status": "ok", "service": "ReviewInsight API"}

    return app

