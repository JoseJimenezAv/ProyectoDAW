
// Obtener los elementos del formulario
const formulario = document.getElementById('form-contacto');
const campoNombre = document.getElementById('nombre');
const campoCorreo = document.getElementById('correo');
const campoAsunto = document.getElementById('asunto');
const campoMensaje = document.getElementById('mensaje');
const mensajeConfirmacion = document.getElementById('mensaje-confirmacion');

// Evento para enviar el formulario
formulario.addEventListener('submit', function(event) {
    // Evitar que la página se recargue
    event.preventDefault();

    // Obtener los valores ingresados
    const nombre = campoNombre.value.trim();
    const correo = campoCorreo.value.trim();
    const asunto = campoAsunto.value;
    const mensaje = campoMensaje.value.trim();

    // Limpiar mensajes anteriores
    mensajeConfirmacion.textContent = '';
    mensajeConfirmacion.classList.remove('error');

    // Validar nombre
    if (nombre.length < 3) {
        mostrarMensaje('El nombre debe tener al menos 3 caracteres.', true);
        campoNombre.focus();
        return;
    }

    // Validar correo
    const expresionCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!expresionCorreo.test(correo)) {
        mostrarMensaje('Ingresa un correo electrónico válido.', true);
        campoCorreo.focus();
        return;
    }

    // Validar asunto
    if (asunto === '') {
        mostrarMensaje('Selecciona un asunto para tu consulta.', true);
        campoAsunto.focus();
        return;
    }

    // Validar mensaje
    if (mensaje.length < 10) {
        mostrarMensaje('El mensaje debe contener al menos 10 caracteres.', true);
        campoMensaje.focus();
        return;
    }

    // Mostrar confirmación
    mostrarMensaje(
        '¡Mensaje enviado correctamente! Gracias por comunicarte con ViajeEC.',
        false
    );

    // Limpiar formulario
    formulario.reset();
});

// Función para mostrar mensajes
function mostrarMensaje(texto, esError) {
    mensajeConfirmacion.textContent = texto;
    if (esError) {
        mensajeConfirmacion.classList.add('error');
    } else {
        mensajeConfirmacion.classList.remove('error');
    }
}


/* =====================================
   PREGUNTAS FRECUENTES
===================================== */
// Obtener todos los botones de preguntas
const botonesPreguntas = document.querySelectorAll('.pregunta-boton');
// Recorrer las preguntas
botonesPreguntas.forEach(function(boton) {
    boton.addEventListener('click', function() {
        // Obtener la pregunta seleccionada
        const preguntaActual = boton.parentElement;
        // Obtener su respuesta
        const respuestaActual = preguntaActual.querySelector('.respuesta');
        // Comprobar si la pregunta está abierta
        const estaAbierta = boton.getAttribute('aria-expanded') === 'true';

        // Cerrar todas las preguntas
        botonesPreguntas.forEach(function(otroBoton) {
            const otraPregunta = otroBoton.parentElement;
            const otraRespuesta = otraPregunta.querySelector('.respuesta');
            otroBoton.setAttribute('aria-expanded', 'false');
            otraPregunta.classList.remove('activa');
            otraRespuesta.style.maxHeight = null;
        });

        // Abrir la pregunta seleccionada
        if (!estaAbierta) {
            boton.setAttribute('aria-expanded', 'true');
            preguntaActual.classList.add('activa');
            respuestaActual.style.maxHeight = respuestaActual.scrollHeight + 'px';
        }
    });
});