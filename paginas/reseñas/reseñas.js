const RESENAS_INICIALES = 6;
const RESENAS_POR_CLIC = 5;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// Comprobación: si falta algo en el HTML, se avisa con claridad 
const ELEMENTOS_REQUERIDOS = [
  "#lista-resenas", "#filtro-estrellas", "#filtro-orden", "#sin-resultados",
  "#contador-resenas", "#btn-ver-mas", "#btn-ver-menos", ".puntaje",
  ".resumen > .estrellas", "#total-resenas", ".barra", "#btn-nueva-resena",
  "#panel-nueva-resena", "#form-resena", "#mensaje-formulario", "#aviso-publicacion"
];
const elementosFaltantes = ELEMENTOS_REQUERIDOS.filter(function (selector) {
  return document.querySelector(selector) === null;
});
if (elementosFaltantes.length > 0) {
  console.error("reseñas.js: faltan estos elementos en el HTML:", elementosFaltantes);
  throw new Error("Faltan elementos en el HTML: " + elementosFaltantes.join(", "));
}

const listaResenas = document.querySelector("#lista-resenas");
const filtroEstrellas = document.querySelector("#filtro-estrellas");
const filtroOrden = document.querySelector("#filtro-orden");
const mensajeVacio = document.querySelector("#sin-resultados");
const contador = document.querySelector("#contador-resenas");
const botonVerMas = document.querySelector("#btn-ver-mas");
const botonVerMenos = document.querySelector("#btn-ver-menos");

const textoPuntaje = document.querySelector(".puntaje");
const estrellasResumen = document.querySelector(".resumen > .estrellas");
const textoTotal = document.querySelector("#total-resenas");
const barras = document.querySelectorAll(".barra");

const botonNueva = document.querySelector("#btn-nueva-resena");
const panel = document.querySelector("#panel-nueva-resena");
const formulario = document.querySelector("#form-resena");
const mensajeFormulario = document.querySelector("#mensaje-formulario");
const avisoPublicacion = document.querySelector("#aviso-publicacion");

let cantidadVisible = RESENAS_INICIALES;
let temporizadorAviso = null;

// Conteos iniciales de cada calificación, leídos del HTML antes de modificar nada
const conteosBase = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};

// Se consulta el DOM cada vez, así incluye las tarjetas creadas con JS
function obtenerTarjetas() {
  return Array.from(listaResenas.querySelectorAll(".resena"));
}

// Crear una tarjeta (createElement + appendChild)
function crearElemento(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) {
    nodo.className = clase;
  }
  if (texto) {
    nodo.textContent = texto;
  }
  return nodo;
}

function obtenerIniciales(nombre) {
  return nombre
    .split(" ")
    .filter(function (palabra) {
      return palabra !== "";
    })
    .slice(0, 2)
    .map(function (palabra) {
      return palabra[0].toUpperCase();
    })
    .join("");
}

function formatearFechaLarga(fecha) {
  const dia = String(fecha.getDate()).padStart(2, "0");
  return dia + " " + MESES[fecha.getMonth()] + " " + fecha.getFullYear();
}

function formatearFechaCorta(fechaISO) {
  return fechaISO.split("-").reverse().join("/");
}

function crearTarjeta(resena) {
  const calificacion = Number(resena.calificacion);
  const fechaPublicacion = new Date(resena.id); // el id es la fecha y hora de creación

  const tarjeta = crearElemento("article", "resena");
  tarjeta.dataset.estrellas = calificacion;
  tarjeta.dataset.fecha = fechaPublicacion.toISOString();
  tarjeta.dataset.origen = "usuario";
  tarjeta.dataset.id = resena.id;

  const avatar = crearElemento("span", "avatar", obtenerIniciales(resena.nombre));
  const nombre = crearElemento("h3", "", resena.nombre);

  const fecha = crearElemento("time", "fecha", formatearFechaLarga(fechaPublicacion));
  fecha.setAttribute("datetime", fechaPublicacion.toISOString());

  const viaje = crearElemento("p", "viaje", "sobre " + resena.viaje + " · viajó el " + formatearFechaCorta(resena.fecha));

  const estrellas = crearElemento("p", "estrellas", "★".repeat(calificacion) + "☆".repeat(5 - calificacion));
  estrellas.setAttribute("aria-label", calificacion + " de 5 estrellas");

  const texto = crearElemento("p", "texto", resena.comentario);

  const botonLeerMas = crearElemento("button", "leer-mas", "Leer más");
  botonLeerMas.type = "button";
  botonLeerMas.setAttribute("aria-expanded", "false");

  const recomendacion = resena.recomienda === "Sí" ? "Lo recomienda" : "No lo recomienda";
  const meta = crearElemento("p", "meta", recomendacion + " · Destacó: " + resena.aspectos.join(", "));

  tarjeta.appendChild(avatar);
  tarjeta.appendChild(nombre);
  tarjeta.appendChild(fecha);
  tarjeta.appendChild(viaje);
  tarjeta.appendChild(estrellas);
  tarjeta.appendChild(texto);
  tarjeta.appendChild(botonLeerMas);
  tarjeta.appendChild(meta);

  return tarjeta;
}

function mostrarResenasGuardadas() {
  const guardadas = obtenerResenas();
  guardadas.forEach(function (resena) {
    listaResenas.appendChild(crearTarjeta(resena));
  });
  console.log("Reseñas guardadas cargadas desde localStorage:", guardadas.length);
}

// Resumen: promedio, total y barras
function actualizarResumen() {
  const conteos = Object.assign({}, conteosBase);

  // Se suman las reseñas guardadas
  obtenerResenas().forEach(function (resena) {
    if (conteos[resena.calificacion] !== undefined) {
      conteos[resena.calificacion] += 1;
    }
  });

  let total = 0;
  let suma = 0;
  Object.keys(conteos).forEach(function (estrellas) {
    total += conteos[estrellas];
    suma += conteos[estrellas] * Number(estrellas);
  });

  const promedio = total > 0 ? suma / total : 0;
  const redondeado = Math.round(promedio);

  textoPuntaje.textContent = promedio.toFixed(1);
  estrellasResumen.textContent = "★".repeat(redondeado) + "☆".repeat(5 - redondeado);
  textoTotal.textContent = "Basado en " + total + " reseñas";

  barras.forEach(function (barra) {
    const cantidad = conteos[barra.dataset.estrellas];
    const porcentaje = total > 0 ? (cantidad / total) * 100 : 0;
    barra.querySelector(".cantidad").textContent = cantidad;
    const relleno = barra.querySelector(".relleno");
    relleno.style.width = porcentaje + "%";
    relleno.style.minWidth = cantidad > 0 ? "4px" : "0";
  });

  console.log("Resumen actualizado -> promedio: " + promedio.toFixed(1) + ", total: " + total, conteos);
}

// "Leer más" / "Leer menos" dentro de cada tarjeta
function activarTarjeta(tarjeta) {
  const boton = tarjeta.querySelector(".leer-mas");
  const texto = tarjeta.querySelector(".texto");

  // Si el texto cabe completo, el botón no hace falta
  if (texto.scrollHeight <= texto.clientHeight + 1) {
    boton.hidden = true;
  }

  boton.addEventListener("click", function () {
    const expandido = texto.classList.toggle("expandido");
    boton.textContent = expandido ? "Leer menos" : "Leer más";
    boton.setAttribute("aria-expanded", expandido);
    console.log("EVENTO click: " + (expandido ? "Leer más" : "Leer menos"));
  });
}

// Filtro + "Ver más / Ver menos"
// Primero se filtra por calificación y luego se muestran solo las primeras "cantidadVisible"
function actualizarLista() {
  const valor = filtroEstrellas.value;
  const todas = obtenerTarjetas();

  const coinciden = todas.filter(function (tarjeta) {
    return valor === "todas" || tarjeta.dataset.estrellas === valor;
  });

  todas.forEach(function (tarjeta) {
    tarjeta.classList.add("oculta");
  });
  coinciden.slice(0, cantidadVisible).forEach(function (tarjeta) {
    tarjeta.classList.remove("oculta");
  });

  const mostradas = Math.min(cantidadVisible, coinciden.length);

  mensajeVacio.textContent = todas.length === 0 ? "Aún no hay reseñas. ¡Sé el primero en compartir tu experiencia!" : "No hay reseñas con esa calificación.";
  mensajeVacio.hidden = coinciden.length > 0;
  contador.textContent = coinciden.length === 0 ? "" : "Mostrando " + mostradas + " de " + coinciden.length + " reseñas";
  botonVerMas.hidden = mostradas >= coinciden.length;
  botonVerMenos.hidden = cantidadVisible <= RESENAS_INICIALES || coinciden.length <= RESENAS_INICIALES;

  console.log("Lista actualizada -> filtro: " + valor + ", mostrando " + mostradas + " de " + coinciden.length);
}

filtroEstrellas.addEventListener("change", function () {
  console.log("EVENTO change: filtro de calificación = " + filtroEstrellas.value);
  cantidadVisible = RESENAS_INICIALES;
  actualizarLista();
});

botonVerMas.addEventListener("click", function () {
  cantidadVisible += RESENAS_POR_CLIC;
  console.log("EVENTO click: Ver más -> ahora se piden " + cantidadVisible);
  actualizarLista();
});

botonVerMenos.addEventListener("click", function () {
  cantidadVisible = RESENAS_INICIALES;
  console.log("EVENTO click: Ver menos -> se vuelve a " + RESENAS_INICIALES);
  actualizarLista();
  listaResenas.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Ordenar
function ordenar() {
  const criterio = filtroOrden.value;
  const lista = obtenerTarjetas();

  lista.sort(function (a, b) {
    const fechaA = new Date(a.dataset.fecha);
    const fechaB = new Date(b.dataset.fecha);

    if (criterio === "recientes") {
      return fechaB - fechaA;
    }
    if (criterio === "antiguas") {
      return fechaA - fechaB;
    }
    if (criterio === "mejores") {
      return (b.dataset.estrellas - a.dataset.estrellas) || (fechaB - fechaA);
    }
    if (criterio === "peores") {
      return (a.dataset.estrellas - b.dataset.estrellas) || (fechaB - fechaA);
    }
    return 0;
  });

  lista.forEach(function (tarjeta) {
    listaResenas.appendChild(tarjeta); // appendChild mueve el nodo a su nueva posición
  });
  console.log("Reseñas ordenadas por: " + criterio);
}

filtroOrden.addEventListener("change", function () {
  console.log("EVENTO change: ordenar por " + filtroOrden.value);
  ordenar();
  cantidadVisible = RESENAS_INICIALES;
  actualizarLista();
});

// Botón "Nueva reseña": despliega y oculta el formulario
function abrirPanel() {
  panel.hidden = false;
  botonNueva.setAttribute("aria-expanded", "true");
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
  formulario.querySelector("#nombre").focus();
  console.log("Formulario de nueva reseña desplegado");
}

function cerrarPanel() {
  panel.hidden = true;
  botonNueva.setAttribute("aria-expanded", "false");
  formulario.reset();
  limpiarErrores(formulario);
  ocultarMensaje(mensajeFormulario);
  console.log("Formulario de nueva reseña oculto");
}

botonNueva.addEventListener("click", function () {
  console.log("EVENTO click: botón Nueva reseña");
  if (panel.hidden) {
    abrirPanel();
  } else {
    cerrarPanel();
  }
});

document.querySelector("#btn-cancelar").addEventListener("click", function () {
  console.log("EVENTO click: Cancelar");
  cerrarPanel();
});

document.querySelector("#btn-cerrar-panel").addEventListener("click", function () {
  console.log("EVENTO click: X (cerrar formulario)");
  cerrarPanel();
});

function mostrarAviso(texto) {
  avisoPublicacion.textContent = texto;
  avisoPublicacion.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () {
    avisoPublicacion.hidden = true;
  }, 5000);
}

// Publicar reseña (solo crear)
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  console.log("EVENTO submit: se pulsó Publicar reseña");

  const datos = validarYObtenerDatos(formulario, mensajeFormulario);
  if (datos === null) {
    return;
  }

  datos.id = Date.now();
  const resenas = obtenerResenas();
  resenas.push(datos);
  guardarResenas(resenas);
  console.log("RESEÑA CREADA:", datos);

  const tarjeta = crearTarjeta(datos);
  listaResenas.appendChild(tarjeta);
  filtroEstrellas.value = "todas";
  filtroOrden.value = "recientes";
  cantidadVisible = RESENAS_INICIALES;
  ordenar();
  actualizarResumen();
  actualizarLista();
  activarTarjeta(tarjeta);

  cerrarPanel();
  mostrarAviso("¡Reseña publicada! Ya aparece en la lista.");
  tarjeta.scrollIntoView({ behavior: "smooth", block: "center" });
});

// Inicio
console.log("Página de reseñas cargada");
activarValidacionEnVivo(formulario, mensajeFormulario);
if (USAR_CATALOGO) {
  cargarViajesDelCatalogo(formulario.querySelector("#viaje"));
}
mostrarResenasGuardadas();
obtenerTarjetas().forEach(activarTarjeta);
ordenar();
actualizarResumen();
actualizarLista();
