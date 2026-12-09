"""Crea las tablas de SIG-CDA en MySQL a partir de schema.sql.

Uso (desde la carpeta backend/):
    python scripts/setup_db.py
"""
import os
import sys

import mysql.connector

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.config import Config  # noqa: E402

SCHEMA = os.path.join(os.path.dirname(__file__), "schema.sql")


def main():
    with open(SCHEMA, encoding="utf-8") as f:
        sin_comentarios = "\n".join(l for l in f if not l.lstrip().startswith("--"))
    sentencias = [s.strip() for s in sin_comentarios.split(";") if s.strip()]

    conn = mysql.connector.connect(
        host=Config.DB_HOST,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        port=Config.DB_PORT,
    )
    cursor = conn.cursor()
    for sentencia in sentencias:
        cursor.execute(sentencia)
    conn.commit()
    conn.close()
    print("Tablas creadas correctamente")


if __name__ == "__main__":
    main()
