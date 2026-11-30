const CLAVE_STORAGE = "resenas";
const USAR_CATALOGO = true;
const CLAVE_CATALOGO = "viajes";
const CAMPO_NOMBRE = "titulo";

const btnCerrarSesion = document.getElementById("btnCerrarSesion");

// localStorage
function obtenerResenas() {
  try {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    return guardado ? JSON.parse(guardado) : [];
  } catch (error) {
    console.error("No se pudo leer localStorage:", error);
    return [];
  }
}

function guardarResenas(lista) {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(lista));
  console.log("localStorage actualizado. Total de reseñas guardadas:", lista.length);
}

// Viajes del catálogo
function cargarViajesDelCatalogo(select) {
  try {
    const catalogo = JSON.parse(localStorage.getItem(CLAVE_CATALOGO));
    const viajes = Array.isArray(catalogo)
      ? catalogo.filter(function (v) {
          return typeof v[CAMPO_NOMBRE] === "string" && v[CAMPO_NOMBRE].trim() !== "";
        })
      : [];

    if (viajes.length === 0) {
      select.innerHTML = '<option value="">Primero registra un viaje en el catálogo</option>';
      return;
    }

    select.innerHTML = '<option value="">Selecciona un viaje</option>';
    viajes.forEach(function (v) {
      const opcion = document.createElement("option");
      opcion.value = v.id;
      opcion.textContent = v[CAMPO_NOMBRE];
      select.appendChild(opcion);
    });
  } catch (error) {
    console.warn("No se pudo leer el catálogo:", error);
  }
}

// Leer los valores del formulario
function valorRadio(formulario, nombre) {
  const marcado = formulario.querySelector('input[name="' + nombre + '"]:checked');
  return marcado ? marcado.value : "";
}

function valoresChecks(formulario, nombre) {
  const marcados = formulario.querySelectorAll('input[name="' + nombre + '"]:checked');
  return Array.from(marcados).map(function (check) {
    return check.value;
  });
}

function leerFormulario(formulario) {
  const selectViaje = formulario.querySelector("#viaje");
  const hayViaje = selectViaje.value !== "";

  return {
    nombre: formulario.querySelector("#nombre").value.trim(),
    correo: formulario.querySelector("#correo").value.trim(),
    idViaje: hayViaje ? Number(selectViaje.value) : null,
    viaje: hayViaje ? selectViaje.selectedOptions[0].textContent : "",
    calificacion: valorRadio(formulario, "calificacion"),
    fecha: formulario.querySelector("#fecha").value,
    recomienda: valorRadio(formulario, "recomienda"),
    aspectos: valoresChecks(formulario, "aspectos"),
    comentario: formulario.querySelector("#comentario").value.trim()
  };
}

function formularioVacio(datos) {
  return (
    datos.nombre === "" &&
    datos.correo === "" &&
    datos.idViaje === null &&
    datos.calificacion === "" &&
    datos.fecha === "" &&
    datos.recomienda === "" &&
    datos.aspectos.length === 0 &&
    datos.comentario === ""
  );
}

function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return hoy.getFullYear() + "-" + mes + "-" + dia;
}

function validarFormulario(datos) {
  const errores = {};

  if (datos.idViaje === null) {
    errores.viaje = "Selecciona el viaje que quieres reseñar.";
  }

  // Nombre
  if (datos.nombre === "") {
    errores.nombre = "El nombre es obligatorio.";
  } else if (datos.nombre.length < 3) {
    errores.nombre = "El nombre debe tener al menos 3 caracteres.";
  } else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(datos.nombre)) {
    errores.nombre = "El nombre solo puede tener letras y espacios.";
  }

  // Correo
  if (datos.correo === "") {
    errores.correo = "El correo es obligatorio.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.correo)) {
    errores.correo = "Escribe un correo válido, por ejemplo: nombre@correo.com";
  }

  // Viaje
  if (datos.idViaje === null) {
    errores.viaje = "Selecciona el viaje que quieres reseñar.";
  }

  // Calificación
  if (datos.calificacion === "") {
    errores.calificacion = "Elige una calificación de 1 a 5 estrellas.";
  }

  // Fecha
  if (datos.fecha === "") {
    errores.fecha = "Selecciona la fecha del viaje.";
  } else if (datos.fecha > fechaDeHoy()) {
    errores.fecha = "La fecha del viaje no puede ser futura.";
  } else if (datos.fecha < "2000-01-01") {
    errores.fecha = "La fecha no puede ser anterior al año 2000.";
  }

  // Recomendación
  if (datos.recomienda === "") {
    errores.recomienda = "Indica si recomendarías este viaje.";
  }

  // Aspectos
  if (datos.aspectos.length === 0) {
    errores.aspectos = "Elige al menos un aspecto destacado.";
  }

  // Comentario
  if (datos.comentario === "") {
    errores.comentario = "El comentario es obligatorio.";
  } else if (datos.comentario.length < 20) {
    errores.comentario = "El comentario debe tener al menos 20 caracteres (llevas " + datos.comentario.length + ").";
  } else if (datos.comentario.length > 500) {
    errores.comentario = "El comentario no puede pasar de 500 caracteres (llevas " + datos.comentario.length + ").";
  }

  return errores;
}

// Mensajes para el usuario
function mostrarErrores(formulario, errores) {
  Object.keys(errores).forEach(function (campo) {
    const span = formulario.querySelector("#error-" + campo);
    if (span) {
      span.textContent = errores[campo];
      span.parentElement.classList.add("invalido");
    }
  });
}

function limpiarErrores(formulario) {
  formulario.querySelectorAll(".error").forEach(function (span) {
    span.textContent = "";
    span.parentElement.classList.remove("invalido");
  });
}

function limpiarErrorDe(formulario, nombreCampo) {
  const span = formulario.querySelector("#error-" + nombreCampo);
  if (span) {
    span.textContent = "";
    span.parentElement.classList.remove("invalido");
  }
}

function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = (tipo === "exito" ? "mensaje-exito" : "mensaje-error") + " campo-completo";
  elemento.setAttribute("role", tipo === "exito" ? "status" : "alert");
  elemento.hidden = false;
}

function ocultarMensaje(elemento) {
  elemento.hidden = true;
}

// Validar al enviar
function validarYObtenerDatos(formulario, mensajeFormulario) {
  limpiarErrores(formulario);
  ocultarMensaje(mensajeFormulario);

  const datos = leerFormulario(formulario);
  console.log("Datos leídos del formulario:", datos);

  const errores = validarFormulario(datos);
  const camposConError = Object.keys(errores);

  if (formularioVacio(datos)) {
    mostrarErrores(formulario, errores);
    mostrarMensaje(mensajeFormulario, "No has llenado ningún campo. Completa el formulario para publicar tu reseña.", "error");
    console.warn("VALIDACIÓN FALLIDA: el formulario está completamente vacío");
    return null;
  }

  if (camposConError.length > 0) {
    mostrarErrores(formulario, errores);
    mostrarMensaje(mensajeFormulario, "Revisa los " + camposConError.length + " campo(s) marcados en rojo antes de continuar.", "error");
    console.warn("VALIDACIÓN FALLIDA en " + camposConError.length + " campo(s):", errores);

    const primerCampo = formulario.querySelector('[name="' + camposConError[0] + '"]');
    if (primerCampo) {
      primerCampo.focus();
    }
    return null;
  }

  console.log("VALIDACIÓN CORRECTA: todos los campos son válidos");
  return datos;
}

// Validación en tiempo real
function validarCampo(formulario, mensajeFormulario, nombreCampo) {
  const errores = validarFormulario(leerFormulario(formulario));
  limpiarErrorDe(formulario, nombreCampo);

  if (errores[nombreCampo]) {
    const soloEste = {};
    soloEste[nombreCampo] = errores[nombreCampo];
    mostrarErrores(formulario, soloEste);
    console.warn("Validación en tiempo real -> '" + nombreCampo + "': " + errores[nombreCampo]);
  } else {
    console.log("Validación en tiempo real -> '" + nombreCampo + "': correcto");
  }

  if (Object.keys(errores).length === 0 && mensajeFormulario.classList.contains("mensaje-error")) {
    ocultarMensaje(mensajeFormulario);
  }
}

function activarValidacionEnVivo(formulario, mensajeFormulario) {
  formulario.querySelectorAll("input, select, textarea").forEach(function (campo) {
    if (campo.type === "hidden") {
      return;
    }
    const evento = campo.type === "text" || campo.tagName === "TEXTAREA" ? "input" : "change";

    campo.addEventListener(evento, function () {
      const valor = campo.type === "checkbox" ? campo.checked : campo.value;
      console.log("EVENTO " + evento + " en '" + campo.name + "':", valor);
      validarCampo(formulario, mensajeFormulario, campo.name);
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const campoFecha = document.getElementById("fecha");
  if (campoFecha) {
    campoFecha.max = fechaDeHoy();
  }
});

// CRUD de administración
(function () {
  // Si no existe la tabla, no hace nada
  if (document.getElementById("tabla-cuerpo") === null) {
    return;
  }

  const ELEMENTOS_REQUERIDOS = [
    "#btnCerrarSesion", "#btn-nueva-resena", "#panel-nueva-resena", "#titulo-panel",
    "#form-resena", "#id-edicion", "#mensaje-formulario", "#aviso-operacion",
    "#buscar", "#tabla-cuerpo", "#sin-datos", "#btn-cancelar", "#btn-cerrar-panel"
  ];
  const elementosFaltantes = ELEMENTOS_REQUERIDOS.filter(function (selector) {
    return document.querySelector(selector) === null;
  });
  if (elementosFaltantes.length > 0) {
    console.error("reseñas.js (CRUD): faltan estos elementos en el HTML:", elementosFaltantes);
    throw new Error("Faltan elementos en el HTML: " + elementosFaltantes.join(", "));
  }

  const btnCerrarSesion = document.querySelector("#btnCerrarSesion");
  const botonNueva = document.querySelector("#btn-nueva-resena");
  const botonCancelar = document.querySelector("#btn-cancelar");
  const botonCerrarPanel = document.querySelector("#btn-cerrar-panel");
  const panel = document.querySelector("#panel-nueva-resena");
  const tituloPanel = document.querySelector("#titulo-panel");
  const formulario = document.querySelector("#form-resena");
  const campoIdEdicion = document.querySelector("#id-edicion");
  const mensajeFormulario = document.querySelector("#mensaje-formulario");
  const avisoOperacion = document.querySelector("#aviso-operacion");
  const campoBusqueda = document.querySelector("#buscar");
  const tablaCuerpo = document.querySelector("#tabla-cuerpo");
  const textoSinDatos = document.querySelector("#sin-datos");
  const botonGuardar = formulario.querySelector(".acciones .boton-principal");

  let temporizadorAviso = null;

  // Muestra un aviso y lo oculta después de 5 segundos
  function mostrarAviso(texto) {
    avisoOperacion.textContent = texto;
    avisoOperacion.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
      avisoOperacion.hidden = true;
    }, 5000);
  }

  // Cambia la fecha de AAAA-MM-DD a DD/MM/AAAA
  function formatearFecha(fechaISO) {
    return fechaISO.split("-").reverse().join("/");
  }

  // Crea una celda de tabla con texto
  function crearCelda(texto) {
    const celda = document.createElement("td");
    celda.textContent = texto;
    return celda;
  }

  // Crea un botón con su texto, clase y acción
  function crearBoton(texto, clase, accion) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = texto;
    boton.className = clase;
    boton.addEventListener("click", accion);
    return boton;
  }

  // Crea una fila de la tabla con los datos de una reseña
  function crearFila(resena) {
    const fila = document.createElement("tr");
    fila.appendChild(crearCelda(resena.nombre));
    fila.appendChild(crearCelda(resena.viaje));
    fila.appendChild(crearCelda("★".repeat(Number(resena.calificacion)) + " (" + resena.calificacion + ")"));
    fila.appendChild(crearCelda(formatearFecha(resena.fecha)));
    fila.appendChild(crearCelda(resena.recomienda));

    const celdaAcciones = document.createElement("td");
    celdaAcciones.appendChild(crearBoton("Editar", "boton-tabla", function () {
      cargarParaEditar(resena.id);
    }));
    celdaAcciones.appendChild(crearBoton("Eliminar", "boton-tabla boton-eliminar", function () {
      eliminarResena(resena.id);
    }));
    fila.appendChild(celdaAcciones);

    return fila;
  }

  // Dibuja la tabla aplicando el filtro de búsqueda
  function mostrarTabla() {
    const todas = obtenerResenas();
    const texto = campoBusqueda.value.trim().toLowerCase();

    const resenas = todas.filter(function (resena) {
      return resena.nombre.toLowerCase().includes(texto) || resena.viaje.toLowerCase().includes(texto);
    });

    tablaCuerpo.innerHTML = "";
    textoSinDatos.textContent = todas.length === 0
      ? "Aún no hay reseñas guardadas."
      : "Ninguna reseña coincide con la búsqueda.";
    textoSinDatos.hidden = resenas.length > 0;

    resenas.forEach(function (resena) {
      tablaCuerpo.appendChild(crearFila(resena));
    });

    console.log("Tabla actualizada. Mostrando " + resenas.length + " de " + todas.length + " reseñas");
  }

  // Deja el formulario limpio y en modo "nueva reseña"
  function reiniciarFormulario() {
    formulario.reset();
    campoIdEdicion.value = "";
    tituloPanel.textContent = "Nueva reseña";
    botonGuardar.textContent = "Publicar reseña";
    limpiarErrores(formulario);
    ocultarMensaje(mensajeFormulario);
  }

  // Muestra el panel del formulario
  function abrirPanel() {
    panel.hidden = false;
    botonNueva.setAttribute("aria-expanded", "true");
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
    formulario.querySelector("#nombre").focus();
  }

  // Oculta el panel y limpia el formulario
  function cerrarPanel() {
    panel.hidden = true;
    botonNueva.setAttribute("aria-expanded", "false");
    reiniciarFormulario();
  }

  // Pone los datos de una reseña en el formulario para editarla
  function cargarParaEditar(id) {
    const resena = obtenerResenas().find(function (r) {
      return r.id === id;
    });

    if (!resena) {
      console.warn("No se encontró la reseña con id", id);
      return;
    }

    console.log("EVENTO click: Editar reseña de", resena.nombre, resena);
    reiniciarFormulario();

    formulario.querySelector("#nombre").value = resena.nombre;
    formulario.querySelector("#correo").value = resena.correo;
    formulario.querySelector("#fecha").value = resena.fecha;
    formulario.querySelector("#comentario").value = resena.comentario;
    formulario.querySelector('input[name="calificacion"][value="' + resena.calificacion + '"]').checked = true;
    formulario.querySelector('input[name="recomienda"][value="' + resena.recomienda + '"]').checked = true;
    formulario.querySelectorAll('input[name="aspectos"]').forEach(function (check) {
      check.checked = resena.aspectos.includes(check.value);
    });

    // Si el viaje ya no está en la lista, se agrega para no perderlo
    
    const selectViaje = formulario.querySelector("#viaje");
    const idBuscado = resena.idViaje != null ? String(resena.idViaje) : "";

    if (idBuscado !== "") {
      const existe = Array.from(selectViaje.options).some(function (opcion) {
        return opcion.value === idBuscado;
      });
      if (!existe) {
        const opcion = document.createElement("option");
        opcion.value = idBuscado;
        opcion.textContent = resena.viaje + " (ya no está en el catálogo)";
        selectViaje.appendChild(opcion);
      }
    }
    selectViaje.value = idBuscado;

    campoIdEdicion.value = resena.id;
    tituloPanel.textContent = "Editar reseña";
    botonGuardar.textContent = "Guardar cambios";
    abrirPanel();
  }

 
  // Elimina una reseña después de confirmar
  function eliminarResena(id) {
    const resenas = obtenerResenas();
    const resena = resenas.find(function (r) {
      return r.id === id;
    });
    if (!resena) {
      return;
    }

    console.log("EVENTO click: Eliminar reseña de", resena.nombre);
    if (!confirm("¿Seguro que quieres eliminar la reseña de " + resena.nombre + "?")) {
      console.log("Eliminación cancelada por el usuario");
      return;
    }

    guardarResenas(resenas.filter(function (r) {
      return r.id !== id;
    }));

    if (campoIdEdicion.value === String(id)) {
      cerrarPanel();
    }
    mostrarTabla();
    mostrarAviso("Reseña eliminada.");
    console.log("Reseña eliminada correctamente");
  }

  // Crea una reseña nueva o actualiza una existente
  function guardarDesdeFormulario(evento) {
    evento.preventDefault();
    console.log("EVENTO submit: se pulsó el botón del formulario");

    const datos = validarYObtenerDatos(formulario, mensajeFormulario);
    if (datos === null) {
      return;
    }

    const resenas = obtenerResenas();
    let textoAviso;

    // Si hay un id guardado, se está editando; si no, es una reseña nueva
    if (campoIdEdicion.value !== "") {
      const id = Number(campoIdEdicion.value);
      const indice = resenas.findIndex(function (r) {
        return r.id === id;
      });
      datos.id = id;
      resenas[indice] = datos;
      console.log("RESEÑA ACTUALIZADA:", datos);
      textoAviso = "¡Cambios guardados!";
    } else {
      datos.id = Date.now();
      resenas.push(datos);
      console.log("RESEÑA CREADA:", datos);
      textoAviso = "¡Reseña publicada! Ya aparece en la página de reseñas.";
    }

    guardarResenas(resenas);
    cerrarPanel();
    mostrarTabla();
    mostrarAviso(textoAviso);
  }

  btnCerrarSesion.addEventListener("click", function () {
    // Pregunta antes de cerrar sesión
    if (confirm("¿Deseas cerrar sesión?")) {
      localStorage.removeItem("sesion");
      window.location.href = "../../index.html";
    }
  });

  campoBusqueda.addEventListener("input", function () {
    console.log("EVENTO input: búsqueda = '" + campoBusqueda.value + "'");
    mostrarTabla();
  });

  botonNueva.addEventListener("click", function () {
    console.log("EVENTO click: botón Nueva reseña");
    reiniciarFormulario();
    abrirPanel();
  });

  botonCancelar.addEventListener("click", function () {
    console.log("EVENTO click: Cancelar");
    cerrarPanel();
  });

  botonCerrarPanel.addEventListener("click", function () {
    console.log("EVENTO click: X (cerrar formulario)");
    cerrarPanel();
  });

  formulario.addEventListener("submit", guardarDesdeFormulario);

  // Arranque: activa la validación y muestra la tabla
  console.log("CRUD de reseñas cargado");
  activarValidacionEnVivo(formulario, mensajeFormulario);
  if (USAR_CATALOGO) {
    cargarViajesDelCatalogo(formulario.querySelector("#viaje"));
  }
  mostrarTabla();
})();
