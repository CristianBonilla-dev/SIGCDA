"""Punto de entrada del servidor.

Desarrollo:  python wsgi.py
Producción:  gunicorn wsgi:app
"""
from app import create_app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True)
