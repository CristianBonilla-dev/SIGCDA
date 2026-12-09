import os
import warnings

try:  # Carga backend/.env en desarrollo local (en producción se usan variables del servidor)
    from dotenv import load_dotenv

    load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))
except ImportError:
    pass

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
_JWT_DEV_DEFAULT = "cambia-esta-clave-solo-para-desarrollo"


class Config:
    DB_HOST     = os.environ.get("DB_HOST", "localhost")
    DB_USER     = os.environ.get("DB_USER", "root")
    DB_PASSWORD = os.environ.get("DB_PASSWORD", "")
    DB_NAME     = os.environ.get("DB_NAME", "sigcda_db")
    DB_PORT     = int(os.environ.get("DB_PORT", 3306))

    JWT_SECRET  = os.environ.get("JWT_SECRET", _JWT_DEV_DEFAULT)

    # Carpeta del frontend que Flask sirve como sitio estático (vacío = no servirlo)
    FRONTEND_DIR = os.environ.get("FRONTEND_DIR", os.path.join(BASE_DIR, "frontend"))

    # Orígenes permitidos si el frontend está en otro dominio, separados por coma
    CORS_ORIGINS = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]


if Config.JWT_SECRET == _JWT_DEV_DEFAULT:
    warnings.warn("JWT_SECRET no está definido: usando una clave de desarrollo. "
                  "Defínelo como variable de entorno en producción.")
