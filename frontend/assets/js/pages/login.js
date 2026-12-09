async function iniciarSesion() {
    const correo = document.getElementById('correo').value;
    const contrasena = document.getElementById('contrasena').value;
    const errorMsg = document.getElementById('error-msg');

    errorMsg.style.display = 'none';

    if (!correo || !contrasena) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Por favor ingresa correo y contraseña';
        return;
    }

    try {
        const respuesta = await fetch(API_URL + '/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, contrasena })
        });

        const datos = await respuesta.json();

        if (datos.error) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = datos.mensaje;
            return;
        }

        localStorage.setItem('token', datos.token);
        localStorage.setItem('rol', datos.rol);
        localStorage.setItem('nombre', datos.nombre);

        if (datos.rol === 'admin') {
            window.location.href = '/pages/admin/dashboard.html';
        } else if (datos.rol === 'tecnico') {
            window.location.href = '/pages/tecnico/revisiones.html';
        }

    } catch (error) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Error de conexión con el servidor';
    }
}
