/**
 * Configuración global del frontend de SIG-CDA.
 *
 * API_URL: dirección base del backend.
 *  - Vacío ('')  -> el backend y el frontend están en el mismo dominio
 *                   (el backend de Flask sirve esta carpeta).
 *  - Con valor   -> el frontend se publica aparte, por ejemplo:
 *                   'https://sigcda-backend.up.railway.app'
 */
const API_URL = '';