const formulario = document.getElementById("formReserva");
const campoNombre = document.getElementById("nombre");
const campoCorreo = document.getElementById("correo");
const campoTelefono = document.getElementById("telefono");
const campoServicio = document.getElementById("servicio");
const campoFecha = document.getElementById("fecha");
const campoPersonas = document.getElementById("personas");
const campoEstado = document.getElementById("estado");
const campoAceptacion = document.getElementById("aceptarDatos");
const tablaReservas = document.getElementById("tablaReservas");

const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");

const tituloFormulario = document.getElementById("tituloFormulario");
const mensajeFormulario = document.getElementById("mensajeFormulario");
const buscarReserva = document.getElementById("buscarReserva");

function cargarReservas() {
    try {
        const datos = JSON.parse(localStorage.getItem("reservasViajeEC"));
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        return [];
    }
}

let reservas = cargarReservas();
let idEdicion = null;

// CARGAR VIAJEROS DESDE EL CRUD DE VIAJEROS
function cargarViajeros(){
    try{
        const datos = JSON.parse(localStorage.getItem("viajeros"));
        return Array.isArray(datos) ? datos : [];
    } catch(error){
        return [];
    }
}

// LLENAR EL SELECT DE VIAJEROS
function llenarSelectViajeros(){
    const viajeros = cargarViajeros();

    campoNombre.innerHTML = '<option value="">Selecciona un viajero</option>';

    viajeros.forEach(function(viajero) {
        const opcion = document.createElement("option");
        opcion.value = viajero.id;
        opcion.textContent = viajero.nombre;
        campoNombre.appendChild(opcion);
    });

    if (viajeros.length === 0) {
        campoNombre.innerHTML =
            '<option value="">No hay viajeros registrados</option>';
    }
}

// AUTOCOMPLETAR CORREO Y TELEFONO
function autocompletarViajero() {
    const viajero = cargarViajeros().find(function(v) {
        return String(v.id) === campoNombre.value;
    });

    campoCorreo.value = viajero ? viajero.correo : "";
    campoTelefono.value = viajero ? viajero.telefono : "";
}

campoNombre.addEventListener("change", autocompletarViajero);

// GUARDAR RESERVAS EN LOCALSTORAGE
function guardarLocalStorage() {
    localStorage.setItem("reservasViajeEC", JSON.stringify(reservas));
}

// OBTENER TIPO DE RESERVA
function obtenerTipoReserva() {
    const seleccionado = document.querySelector(
        'input[name="tipoReserva"]:checked'
    );

    return seleccionado ? seleccionado.value : "";
}

// OBTENER FECHA ACTUAL
function obtenerFechaActual() {
    const fecha = new Date();

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// MOSTRAR ERRORES
function mostrarError(id, mensaje) {
    document.getElementById(id).textContent = mensaje;
}

// LIMPIAR ERRORES
function limpiarErrores() {
    document.querySelectorAll(".error-campo").forEach(function(error) {
        error.textContent = "";
    });

    mensajeFormulario.textContent = "";
    mensajeFormulario.className = "mensaje-formulario";
}

// MOSTRAR MENSAJES
function mostrarMensaje(texto, tipo) {
    mensajeFormulario.textContent = texto;
    mensajeFormulario.className = "mensaje-formulario " + tipo;
}

// VALIDAR FORMULARIO
function validarFormulario() {
    limpiarErrores();
    let valido = true;
    const nombre = campoNombre.value;
    const correo = campoCorreo.value.trim();
    const telefono = campoTelefono.value.trim();
    const servicio = campoServicio.value;
    const fecha = campoFecha.value;
    const personasTexto = campoPersonas.value.trim();
    const personas = Number(personasTexto);
    const tipo = obtenerTipoReserva();

    // VALIDAR NOMBRE
    if (nombre === "") {
        mostrarError("errorNombre", "Selecciona un viajero.");
        valido = false;
    }

    // VALIDAR CORREO
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (correo === "") {
        mostrarError("errorCorreo", "El correo electrónico es obligatorio.");
        valido = false;
    } else if (!expresionCorreo.test(correo)) {
        mostrarError("errorCorreo", "Ingresa un correo electrónico válido.");
        valido = false;
    }

    // VALIDAR TELEFONO
    const telefonoLimpio = telefono.replace(/[\s-]/g, "");
    const expresionTelefono = /^\+?[0-9]{7,15}$/;

    if (telefono === "") {
        mostrarError("errorTelefono", "El teléfono es obligatorio.");
        valido = false;
    } else if (!expresionTelefono.test(telefonoLimpio)) {
        mostrarError("errorTelefono", "Ingresa un teléfono válido de 7 a 15 dígitos.");
        valido = false;
    }

    // VALIDAR SERVICIO
    if (servicio === "") {
        mostrarError("errorServicio", "Selecciona un servicio turístico.");
        valido = false;
    }

    // VALIDAR FECHA
    if (fecha === "") {
        mostrarError("errorFecha", "Selecciona una fecha válida para la reserva.");
        valido = false;
    } else if (fecha < obtenerFechaActual()) {
        mostrarError("errorFecha", "La fecha no puede ser anterior al día actual.");
        valido = false;
    }

    // VALIDAR NUMERO DE PERSONAS
    if (personasTexto === "") {
        mostrarError("errorPersonas", "Ingresa un número de personas válido.");
        valido = false;
    } else if (!Number.isInteger(personas) || personas < 1 || personas > 20) {
        mostrarError("errorPersonas", "La cantidad debe estar entre 1 y 20 personas.");
        valido = false;
    }

    // VALIDAR TIPO DE RESERVA
    if (tipo === "") {
        mostrarError("errorTipo", "Selecciona un tipo de reserva.");
        valido = false;
    }

    // VALIDAR CONFIRMACION DE DATOS
    if (!campoAceptacion.checked) {
        mostrarError("errorAceptacion", "Debes confirmar que los datos son correctos.");
        valido = false;
    }

    return valido;
}

// REGISTRAR Y ACTUALIZAR RESERVAS
formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!validarFormulario()) {
        mostrarMensaje("Revisa los campos señalados antes de continuar.", "error");
        return;
    }

    const viajeroSeleccionado = cargarViajeros().find(function(v){
        return String(v.id) === campoNombre.value;
    });

    const reserva = {
        id: idEdicion !== null ? idEdicion : Date.now(),
        viajeroId: viajeroSeleccionado.id,
        nombre: viajeroSeleccionado.nombre,
        correo: viajeroSeleccionado.correo,
        telefono: viajeroSeleccionado.telefono,
        servicio: campoServicio.value,
        fecha: campoFecha.value,
        personas: Number(campoPersonas.value),
        tipo: obtenerTipoReserva(),
        estado: campoEstado.value
    };

    let mensaje;

    // ACTUALIZAR RESERVA EXISTENTE
    if (idEdicion !== null) {
        const indice = reservas.findIndex(function(item) {
            return item.id === idEdicion;
        });

        if (indice !== -1) {
            reservas[indice] = reserva;
            mensaje = "La reserva se actualizó correctamente.";
        } else {
            mostrarMensaje("No se encontró la reserva que deseas editar.", "error");
            return;
        }
    } else {
        // CREAR NUEVA RESERVA
        reservas.push(reserva);
        mensaje = "La reserva se registró correctamente.";
    }

    // GUARDAR CAMBIOS
    guardarLocalStorage();

    // ACTUALIZAR INFORMACION
    mostrarReservas();
    actualizarResumen();

    // REINICIAR FORMULARIO
    formulario.reset();
    campoCorreo.value = "";
    campoTelefono.value = "";
    idEdicion = null;

    tituloFormulario.textContent = "Registrar nueva reserva";
    btnGuardar.textContent = "Registrar reserva";

    limpiarErrores();
    mostrarMensaje(mensaje, "exito");
});

// FORMATEAR FECHA
function formatearFecha(fecha) {
    if (!fecha) return "";
    const partes = fecha.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// MOSTRAR RESERVAS EN LA TABLA

function mostrarReservas() {
    tablaReservas.innerHTML = "";

    const textoBusqueda = buscarReserva.value.toLowerCase().trim();

    const reservasFiltradas = reservas.filter(function(reserva) {
        return (
            reserva.nombre.toLowerCase().includes(textoBusqueda) ||
            reserva.correo.toLowerCase().includes(textoBusqueda)
        );
    });

    // MOSTRAR MENSAJE SI NO EXISTEN RESERVAS

    if (reservasFiltradas.length === 0) {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 7;
        celda.className = "vacio-tabla";

        celda.textContent = reservas.length === 0
            ? "Todavía no existen reservas registradas."
            : "No se encontraron reservas con esa búsqueda.";

        fila.appendChild(celda);
        tablaReservas.appendChild(fila);

        actualizarContador(0);
        return;
    }

    // RECORRER LOS REGISTROS
    reservasFiltradas.forEach(function(reserva) {
        const fila = document.createElement("tr");
        const celdaViajero = document.createElement("td");
        const nombre = document.createElement("span");
        const correo = document.createElement("span");

        nombre.className = "viajero-nombre";
        nombre.textContent = reserva.nombre;

        correo.className = "viajero-correo";
        correo.textContent = reserva.correo;

        celdaViajero.appendChild(nombre);
        celdaViajero.appendChild(correo);

        fila.appendChild(celdaViajero);

        const datos = [
            reserva.servicio,
            formatearFecha(reserva.fecha),
            reserva.personas,
            reserva.tipo
        ];

        datos.forEach(function(dato) {
            const celda = document.createElement("td");
            celda.textContent = dato;
            fila.appendChild(celda);
        });

        // MOSTRAR ESTADO
        const celdaEstado = document.createElement("td");
        const etiquetaEstado = document.createElement("span");

        etiquetaEstado.className = "estado";

        if (reserva.estado === "Confirmada") {
            etiquetaEstado.classList.add("estado-confirmada");
        } else if (reserva.estado === "Pendiente") {
            etiquetaEstado.classList.add("estado-pendiente");
        } else {
            etiquetaEstado.classList.add("estado-cancelada");
        }

        etiquetaEstado.textContent = reserva.estado;
        celdaEstado.appendChild(etiquetaEstado);

        fila.appendChild(celdaEstado);

        // CREAR BOTONES DE ACCIONES
        const celdaAcciones = document.createElement("td");
        const contenedorAcciones = document.createElement("div");

        contenedorAcciones.className = "acciones";

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.className = "btn-editar";
        botonEditar.textContent = "Editar";
        botonEditar.dataset.accion = "editar";
        botonEditar.dataset.id = reserva.id;

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "btn-eliminar";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.dataset.accion = "eliminar";
        botonEliminar.dataset.id = reserva.id;

        contenedorAcciones.appendChild(botonEditar);
        contenedorAcciones.appendChild(botonEliminar);

        celdaAcciones.appendChild(contenedorAcciones);
        fila.appendChild(celdaAcciones);

        tablaReservas.appendChild(fila);
    });

    actualizarContador(reservasFiltradas.length);
}

// ACTUALIZAR CONTADOR DE LA TABLA
function actualizarContador(cantidad) {
    document.getElementById("contadorTabla").textContent =
        `Mostrando ${cantidad} reservas`;
}

// ACTUALIZAR TARJETAS DE RESUMEN
function actualizarResumen() {
    const total = reservas.length;

    const confirmadas = reservas.filter(function(reserva) {
        return reserva.estado === "Confirmada";
    }).length;

    const pendientes = reservas.filter(function(reserva) {
        return reserva.estado === "Pendiente";
    }).length;

    const canceladas = reservas.filter(function(reserva) {
        return reserva.estado === "Cancelada";
    }).length;

    document.getElementById("totalReservas").textContent = total;
    document.getElementById("reservasConfirmadas").textContent = confirmadas;
    document.getElementById("reservasPendientes").textContent = pendientes;
    document.getElementById("reservasCanceladas").textContent = canceladas;
}

// EDITAR RESERVA
function editarReserva(id) {
    const reserva = reservas.find(function(item) {
        return item.id === id;
    });

    if (!reserva) return;

    // CARGAR INFORMACION EN EL FORMULARIO
    llenarSelectViajeros();
    campoNombre.value = reserva.viajeroId;
    autocompletarViajero();
    campoServicio.value = reserva.servicio;
    campoFecha.value = reserva.fecha;
    campoPersonas.value = reserva.personas;
    campoEstado.value = reserva.estado;

    // SELECCIONAR TIPO DE RESERVA
    const radios = document.querySelectorAll('input[name="tipoReserva"]');

    radios.forEach(function(radio) {
        radio.checked = radio.value === reserva.tipo;
    });

    // GUARDAR ID DE EDICION
    idEdicion = id;

    tituloFormulario.textContent = "Editar reserva";
    btnGuardar.textContent = "Guardar cambios";

    campoAceptacion.checked = false;

    limpiarErrores();

    mostrarMensaje(
        "Modifica la información y confirma nuevamente los datos.",
        "exito"
    );

    // DESPLAZARSE HASTA EL FORMULARIO
    document.getElementById("seccionFormulario").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ELIMINAR RESERVA
function eliminarReserva(id) {
    const reserva = reservas.find(function(item) {
        return item.id === id;
    });

    if (!reserva) return;

    const confirmar = confirm(
        `¿Estás seguro de eliminar la reserva de ${reserva.nombre}?`
    );

    if (confirmar) {
        reservas = reservas.filter(function(item) {
            return item.id !== id;
        });

        guardarLocalStorage();

        mostrarReservas();
        actualizarResumen();

        // LIMPIAR FORMULARIO SI SE ELIMINO EL REGISTRO EDITADO
        if (idEdicion === id) {
            limpiarFormulario();
        }

        alert("La reserva se eliminó correctamente.");
    }
}

// EVENTOS DE LOS BOTONES DE LA TABLA
tablaReservas.addEventListener("click", function(event) {
    const boton = event.target.closest("button[data-accion]");

    if (!boton) return;

    const id = Number(boton.dataset.id);
    const accion = boton.dataset.accion;

    if (accion === "editar") {
        editarReserva(id);
    }

    if (accion === "eliminar") {
        eliminarReserva(id);
    }
});

// BUSCAR RESERVAS
buscarReserva.addEventListener("input", function() {
    mostrarReservas();
});

// LIMPIAR FORMULARIO
function limpiarFormulario() {
    formulario.reset();
    campoCorreo.value = "";
    campoTelefono.value = "";

    idEdicion = null;

    tituloFormulario.textContent = "Registrar nueva reserva";
    btnGuardar.textContent = "Registrar reserva";

    limpiarErrores();
}

// EVENTO DEL BOTON CANCELAR
btnCancelar.addEventListener("click", function() {
    limpiarFormulario();
});

btnCerrarSesion.addEventListener("click", function() {
    if(confirm("¿Deseas cerrar sesión?")){
        localStorage.removeItem("sesion");
        window.location.href = "../../index.html"
    }
})

llenarSelectViajeros();
mostrarReservas();
actualizarResumen();