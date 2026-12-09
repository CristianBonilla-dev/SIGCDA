const token = localStorage.getItem('token');
const nombre = localStorage.getItem('nombre');
if (!token) window.location.href = '/';

async function registrarUsuario() {
    const errorMsg = document.getElementById('error-msg');
    const successMsg = document.getElementById('success-msg');
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';

    const datos = {
        nombre: document.getElementById('nombre').value,
        apellido: document.getElementById('apellido').value,
        telefono: document.getElementById('telefono').value,
        correo: document.getElementById('correo').value,
        contrasena: document.getElementById('contrasena').value,
        rol: document.getElementById('rol').value
    };

    if (!datos.nombre || !datos.apellido || !datos.correo || !datos.contrasena || !datos.rol) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Por favor completa todos los campos obligatorios';
        return;
    }

    try {
        const res = await fetch(API_URL + '/api/usuarios', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(datos)
        });

        const resultado = await res.json();

        if (resultado.error) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = resultado.mensaje;
            return;
        }

        successMsg.style.display = 'block';
        successMsg.textContent = 'Usuario registrado correctamente';
        document.querySelectorAll('.form-control, .form-select').forEach(el => el.value = '');

    } catch (error) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Error de conexión con el servidor';
    }
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = '/';
}
