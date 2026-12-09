const token = localStorage.getItem('token');
if (!token) window.location.href = '/';

const id_revision = localStorage.getItem('id_revision_activa');
if (!id_revision) window.location.href = '/pages/tecnico/revisiones.html';

const ITEMS = [
    { key: 'frenos',        label: 'Sistema de Frenos',      icon: 'bi-shield-check' },
    { key: 'luces',         label: 'Sistema de Luces',        icon: 'bi-lightbulb' },
    { key: 'suspension',    label: 'Sistema de Suspensión',   icon: 'bi-arrows-collapse' },
    { key: 'neumaticos',    label: 'Estado de Neumáticos',    icon: 'bi-circle' },
    { key: 'emision_gases', label: 'Emisión de Gases',        icon: 'bi-wind' },
    { key: 'direccion',     label: 'Sistema de Dirección',    icon: 'bi-compass' },
    { key: 'motor',         label: 'Estado del Motor',        icon: 'bi-gear' },
    { key: 'carroceria',    label: 'Estado de Carrocería',    icon: 'bi-car-front' },
];

let resultados = {};

async function cargarDatos() {
    try {
        // Cargar info de la revisión
        const res = await fetch(API_URL + '/api/revisiones', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const datos = await res.json();
        const revision = datos.revisiones.find(r => r.id_revision == id_revision);

        if (revision) {
            const fecha = new Date(revision.fecha_revision).toLocaleDateString('es-CO');
            document.getElementById('datos-vehiculo').innerHTML = `
                <div class="info-item"><label>Placa</label><span>${revision.placa}</span></div>
                <div class="info-item"><label>Vehículo</label><span>${revision.marca || ''} ${revision.modelo || ''}</span></div>
                <div class="info-item"><label>Propietario</label><span>${revision.nombre_propietario}</span></div>
                <div class="info-item"><label>Fecha</label><span>${fecha}</span></div>
                <div class="info-item"><label>Hora</label><span>${revision.hora_revision || '--:--'}</span></div>
                <div class="info-item"><label>Tipo</label><span>${revision.tipo_revision}</span></div>
            `;
        }

        // Renderizar ítems
        const lista = document.getElementById('lista-items');
        lista.innerHTML = ITEMS.map(item => `
            <div class="item-card" id="card-${item.key}">
                <div class="item-nombre">
                    <i class="bi ${item.icon}"></i>${item.label}
                </div>
                <div>
                    <button class="btn-resultado btn-aprobar" id="btn-ap-${item.key}"
                        onclick="seleccionar('${item.key}', 'aprobado')">
                        ✓ Aprobado
                    </button>
                    <button class="btn-resultado btn-rechazar" id="btn-re-${item.key}"
                        onclick="seleccionar('${item.key}', 'rechazado')">
                        ✗ Rechazado
                    </button>
                </div>
                <textarea class="item-obs" id="obs-${item.key}" rows="2"
                    placeholder="Observación (opcional)..."></textarea>
            </div>
        `).join('');

    } catch(e) {
        console.error(e);
    }
}

function seleccionar(key, resultado) {
    resultados[key] = resultado;
    const card = document.getElementById(`card-${key}`);
    const btnAp = document.getElementById(`btn-ap-${key}`);
    const btnRe = document.getElementById(`btn-re-${key}`);

    card.className = `item-card ${resultado}`;
    btnAp.className = `btn-resultado btn-aprobar${resultado === 'aprobado' ? ' selected' : ''}`;
    btnRe.className = `btn-resultado btn-rechazar${resultado === 'rechazado' ? ' selected' : ''}`;
}

async function guardarInspeccion() {
    const errorMsg = document.getElementById('error-msg');
    const successMsg = document.getElementById('success-msg');
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';

    // Verificar que todos los ítems estén marcados
    const faltantes = ITEMS.filter(i => !resultados[i.key]);
    if (faltantes.length > 0) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = `Faltan ${faltantes.length} ítem(s) por marcar: ${faltantes.map(i => i.label).join(', ')}`;
        return;
    }

    const items = ITEMS.map(item => ({
        nombre_item: item.key,
        resultado: resultados[item.key],
        observacion: document.getElementById(`obs-${item.key}`).value
    }));

    const observaciones = document.getElementById('observaciones-generales').value;

    try {
        const res = await fetch(`${API_URL}/api/revisiones/${id_revision}/resultado`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ items, observaciones })
        });

        const dato = await res.json();

        if (dato.error) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = dato.mensaje;
            return;
        }

        successMsg.style.display = 'block';
        successMsg.textContent = `Inspección guardada — Resultado: ${dato.resultado.toUpperCase()}`;

        setTimeout(() => {
            window.location.href = '/pages/tecnico/revisiones.html';
        }, 2000);

    } catch(e) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Error de conexión con el servidor';
    }
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = '/';
}

cargarDatos();
