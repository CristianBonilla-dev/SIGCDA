"""SIG-CDA - API REST (Flask).

Punto de entrada del paquete: `create_app()` construye la aplicación,
registra los blueprints de la API y, si existe la carpeta del frontend,
la sirve como sitio estático para desplegar todo en un solo servicio.
"""
import os

from flask import Flask, jsonify, send_from_directory
from flask_jwt_extended import JWTManager

from app.config import Config


def create_app(config_class=Config):
    frontend_dir = config_class.FRONTEND_DIR
    sirve_frontend = bool(frontend_dir) and os.path.isdir(frontend_dir)

    app = Flask(
        __name__,
        static_folder=frontend_dir if sirve_frontend else None,
        static_url_path="",
    )
    app.config["JWT_SECRET_KEY"] = config_class.JWT_SECRET

    JWTManager(app)
    _configurar_cors(app, config_class)
    _registrar_blueprints(app)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"}), 200

    if sirve_frontend:
        @app.get("/")
        def index():
            return send_from_directory(frontend_dir, "index.html")

    return app


def _registrar_blueprints(app):
    from app.controllers.auth_controller import auth_bp
    from app.controllers.consulta_controller import consulta_bp
    from app.controllers.revision_controller import revision_bp
    from app.controllers.usuario_controller import usuario_bp
    from app.controllers.vehiculo_controller import vehiculo_bp

    for bp in (auth_bp, usuario_bp, vehiculo_bp, revision_bp, consulta_bp):
        app.register_blueprint(bp)


def _configurar_cors(app, config_class):
    """Habilita CORS solo si el frontend se publica en otro dominio."""
    if not config_class.CORS_ORIGINS:
        return
    from flask_cors import CORS

    CORS(app, resources={r"/api/*": {"origins": config_class.CORS_ORIGINS}})
