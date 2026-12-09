async function consultarVehiculo() {
    const placa     = document.getElementById('placa').value.trim().toUpperCase();
    const documento = document.getElementById('documento').value.trim();
    const errorMsg  = document.getElementById('error-msg');
    const resultadoCard = document.getElementById('resultado-card');

    errorMsg.style.display = 'none';
    resultadoCard.style.display = 'none';

    if (!placa || !documento) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Por favor ingresa la placa y el documento';
        return;
    }

    try {
        const res = await fetch(`${API_URL}/api/consulta?placa=${placa}&documento=${documento}`);
        const datos = await res.json();

        if (datos.error) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = datos.mensaje;
            return;
        }

        // Llenar datos
        document.getElementById('res-placa').textContent = datos.placa;
        document.getElementById('res-vehiculo').textContent = `${datos.marca || ''} ${datos.modelo || ''} ${datos.anio ? '(' + datos.anio + ')' : ''}`;
        document.getElementById('res-propietario').textContent = datos.nombre_propietario;
        document.getElementById('res-fecha').textContent = new Date(datos.fecha_revision).toLocaleDateString('es-CO');
        document.getElementById('res-tipo').textContent = datos.tipo_revision;
        document.getElementById('res-tecnico').textContent = datos.tecnico;

        if (datos.observaciones) {
            document.getElementById('res-obs').innerHTML = `<i class="bi bi-chat-left-text me-1"></i>${datos.observaciones}`;
        }

        const badge = datos.resultado === 'aprobado'
            ? `<span class="resultado-badge badge-aprobado">✓ Aprobado</span>`
            : `<span class="resultado-badge badge-rechazado">✗ Rechazado</span>`;
        document.getElementById('res-resultado').innerHTML = badge;

        // Ítems
        document.getElementById('lista-items').innerHTML = datos.items.map(item => `
            <div class="item-row">
                <div>
                    <div class="item-nombre">${item.nombre_item.replace('_', ' ')}</div>
                    ${item.observacion ? `<div class="item-obs">${item.observacion}</div>` : ''}
                </div>
                <span class="${item.resultado === 'aprobado' ? 'item-resultado-ap' : 'item-resultado-re'}">
                    ${item.resultado === 'aprobado' ? '✓ Aprobado' : '✗ Rechazado'}
                </span>
            </div>
        `).join('');

        resultadoCard.style.display = 'block';

    } catch(e) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Error de conexión con el servidor';
    }
}
