# SIG-CDA · Sistema de Gestión para Centros de Diagnóstico Automotor

Aplicación web para administrar un **Centro de Diagnóstico Automotor (CDA)**: registro de vehículos, programación de revisiones técnico-mecánicas, inspección por ítems a cargo de los técnicos y consulta pública del resultado por parte del propietario.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?logo=bootstrap&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)

## Funcionalidades

| Rol | Qué puede hacer |
|---|---|
| **Administrador** | Dashboard con métricas del mes, gestión de usuarios (admins y técnicos), registro y edición de vehículos, programación de revisiones y asignación de técnico. |
| **Técnico** | Ver sus revisiones asignadas e inspeccionar los 8 ítems (frenos, luces, suspensión, neumáticos, emisión de gases, dirección, motor y carrocería). El resultado se calcula solo: si un ítem se rechaza, la revisión queda rechazada. |
| **Público** | Consultar el estado de la última revisión de su vehículo con la placa y el documento del propietario. |

## Arquitectura

El proyecto está dividido en dos partes independientes:

```
SIGCDA/
├── backend/                  API REST en Flask
│   ├── app/
│   │   ├── __init__.py       create_app(): crea la app y registra los blueprints
│   │   ├── config.py         Configuración por variables de entorno
│   │   ├── controllers/      Endpoints HTTP (/api/...)
│   │   ├── services/         Lógica de negocio
│   │   ├── database/         Conexión a MySQL
│   │   └── utils/            Hash de contraseñas (bcrypt) y JWT
│   ├── scripts/
│   │   ├── schema.sql        Esquema de la base de datos
│   │   └── setup_db.py       Crea las tablas
│   ├── wsgi.py               Punto de entrada (python wsgi.py / gunicorn)
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                 Sitio estático (HTML + CSS + JavaScript)
│   ├── index.html            Inicio de sesión
│   ├── pages/
│   │   ├── consulta.html     Consulta pública
│   │   ├── admin/            dashboard, usuarios, vehículos, revisiones
│   │   └── tecnico/          revisiones, inspección
│   └── assets/
│       ├── css/              Un archivo de estilos por página
│       └── js/
│           ├── config.js     URL de la API (API_URL)
│           └── pages/        Lógica de cada página
│
├── Procfile                  Despliegue (Railway / Heroku)
└── requirements.txt          Delega en backend/requirements.txt (para Railway)
```

**Flujo:** el frontend llama a la API con `fetch` y guarda el token JWT en `localStorage`. El backend valida el token y el rol en cada endpoint protegido.

Hay dos formas de desplegarlo:
- **Un solo servicio (por defecto):** Flask sirve la API en `/api/*` y la carpeta `frontend/` en `/`.
- **Por separado:** el frontend en un hosting estático (Netlify, Vercel, GitHub Pages) y el backend en Railway. Para eso hay que poner la URL del backend en `frontend/assets/js/config.js` y definir `CORS_ORIGINS` en el backend.

## Ejecutar en local

**Requisitos:** Python 3.12 y MySQL 8.

```bash
cd backend
python -m venv venv
venv\Scripts\activate            # Windows  (Linux/macOS: source venv/bin/activate)
pip install -r requirements.txt

copy .env.example .env           # Linux/macOS: cp .env.example .env
# Edita .env con los datos de tu base de datos MySQL

python scripts/setup_db.py       # crea las tablas
python wsgi.py                   # http://localhost:5000
```

## Variables de entorno

| Variable | Descripción | Por defecto |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión a MySQL | `localhost`, `3306`, `root`, *(vacío)*, `sigcda_db` |
| `JWT_SECRET` | Clave para firmar los tokens. **Obligatoria en producción.** | clave de desarrollo |
| `CORS_ORIGINS` | Dominios del frontend si se publica aparte (separados por coma) | *(desactivado)* |
| `FRONTEND_DIR` | Carpeta del frontend que sirve Flask (vacío = no servirlo) | `../frontend` |

## API

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/login` | Público | Inicia sesión y devuelve el token JWT |
| `GET` | `/api/consulta?placa=&documento=` | Público | Última revisión de un vehículo |
| `GET` | `/api/health` | Público | Estado del servicio |
| `GET` | `/api/dashboard` | Admin | Métricas generales |
| `POST` | `/api/usuarios` | Admin | Registrar usuario |
| `GET` / `POST` | `/api/vehiculos` | Autenticado | Listar / registrar vehículos |
| `PUT` | `/api/vehiculos/<id>` | Autenticado | Editar vehículo |
| `GET` / `POST` | `/api/revisiones` | Autenticado / Admin | Listar (el técnico ve solo las suyas) / programar |
| `POST` | `/api/revisiones/<id>/resultado` | Técnico | Registrar el resultado de los 8 ítems |
| `GET` | `/api/revisiones/<id>/items` | Autenticado | Ítems de una revisión |
| `GET` | `/api/historial/<placa>` | Autenticado | Historial de revisiones de un vehículo |
| `GET` | `/api/tecnicos` | Autenticado | Lista de técnicos |

## Base de datos

Cuatro tablas en MySQL (ver [`backend/scripts/schema.sql`](backend/scripts/schema.sql)):

- `USUARIO`: administradores y técnicos (contraseñas con hash bcrypt)
- `VEHICULO`: datos del vehículo y del propietario
- `REVISION`: revisión programada, técnico asignado y resultado
- `ITEM_INSPECCION`: los 8 ítems evaluados en cada revisión

## Autor

**Cristian Bonilla** · [GitHub](https://github.com/CristianBonilla-dev)
