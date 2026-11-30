const form = document.getElementById("formCatalogo");
const tabla = document.getElementById("tablaCatalogo");
const buscador = document.getElementById("buscador");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnCancelar = document.getElementById("btnCancelar");
const btnGuardar = document.getElementById("btnGuardar");
const tituloForm = document.getElementById("tituloForm");
const subtituloForm = document.getElementById("subtituloForm");
const campoId = document.getElementById("idViaje");
const campoTitulo = document.getElementById("titulo");
const campoEmpresa = document.getElementById("empresa");
const campoUbicacion = document.getElementById("ubicacion");
const campoRegion = document.getElementById("region");
const campoDias = document.getElementById("dias");
const campoPrecio = document.getElementById("precio");
const campoImagen = document.getElementById("imagen");
const campoImagenes = document.getElementById("imagenes");
const campoSubtitulo = document.getElementById("subtitulo");
const campoDescripcion = document.getElementById("descripcion");
const campoActividades = document.getElementById("actividades");
const campoLugarEncuentro = document.getElementById("lugarEncuentro");
const campoDetalleEncuentro = document.getElementById("detalleEncuentro");
const campoGuiaNombre = document.getElementById("guiaNombre");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const mensajeForm = document.getElementById("mensajeForm");

const todosLosCampos = [
    campoTitulo, campoEmpresa, campoUbicacion, campoRegion, campoDias, campoPrecio,
    campoImagen, campoImagenes, campoSubtitulo, campoDescripcion, campoActividades,
    campoLugarEncuentro, campoDetalleEncuentro, campoGuiaNombre
];

let viajes = JSON.parse(localStorage.getItem("viajes")) || [];
let guias = JSON.parse(localStorage.getItem("guias")) || [];

function cargarGuias(){
    if(guias.length === 0){
        campoGuiaNombre.innerHTML = `<option value="">Primero registra un guía</option>`;
        return;
    }
    campoGuiaNombre.innerHTML = `<option value="">Selecciona un guía</option>` + guias.map(g => `<option value="${g.id}">${g.nombre} · ${g.especialidad}</option>`).join("");
}

function guardarEnStorage(){
    localStorage.setItem("viajes", JSON.stringify(viajes));
}

function formatearId(id){
    return "#" + String(id).padStart(3, "0");
}

function mostrarTabla(){
    const texto = buscador.value.toLowerCase();

    const lista = viajes.filter(v =>
        v.titulo.toLowerCase().includes(texto) ||
        v.ubicacion.toLowerCase().includes(texto) ||
        v.empresa.toLowerCase().includes(texto) ||
        v.region.toLowerCase().includes(texto)
    );

    if(lista.length === 0){
        tabla.innerHTML = `<tr><td colspan="8" class="sin-datos">No hay registros</td></tr>`;
        return;
    }

    tabla.innerHTML = lista.map(v => `
        <tr>
            <td class="id">${formatearId(v.id)}</td>
            <td><img src="${v.imagen}" alt="Miniatura" class="miniatura-img"></td>
            <td>${v.titulo}</td> 
            <td>${v.ubicacion}</td> 
            <td>${v.empresa}</td> 
            <td>$${Number(v.precio).toFixed(2)}</td> 
            <td>${v.dias} días</td> 
            <td>
                <div class="acciones">
                    <button type="button" onclick="editar(${v.id})" title="Editar">✏️</button>
                    <button type="button" onclick="eliminar(${v.id})" title="Eliminar">🗑️</button>
                </div>
            </td>
        </tr>`).join("");
}

function mostrarError(campo, mensaje){
    campo.classList.add("campo-invalido");
    document.getElementById("error-" + campo.id).textContent = mensaje;
}

function limpiarErrores(){
    todosLosCampos.forEach(function(campo){
        campo.classList.remove("campo-invalido");
        document.getElementById("error-" + campo.id).textContent = "";
    });
    mensajeForm.textContent = "";
    mensajeForm.className = "mensaje-form";
}

function mostrarMensaje(texto, tipo){
    mensajeForm.textContent = texto;
    mensajeForm.className = "mensaje-form " + tipo;
}

function urlValida(texto){
    try{
        const u = new URL(texto);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch(error){
        return false;
    }
}

function validarTexto(campo, nombre, min, max){
    const valor = campo.value.trim();
    if(valor === ""){
        mostrarError(campo, `${nombre} es obligatorio.`);
        return false;
    }
    if(valor.length < min){
        mostrarError(campo, `${nombre} debe tener al menos ${min} caracteres.`);
        return false;
    }
    if(valor.length > max){
        mostrarError(campo, `${nombre} no puede superar los ${max} caracteres.`);
        return false;
    }
    return true;
}

function validarSelect(campo, mensaje){
    if(campo.value === ""){
        mostrarError(campo, mensaje);
        return false;
    }
    return true;
}

function validarFormulario(){
    limpiarErrores();
    let valido = true;

    if(!validarTexto(campoTitulo, "El nombre del paquete", 3, 80)) valido = false;
    if(!validarTexto(campoUbicacion, "La ubicación", 3, 100)) valido = false;
    if(!validarTexto(campoSubtitulo, "El subtítulo", 5, 100)) valido = false;
    if(!validarTexto(campoDescripcion, "La descripción", 20, 500)) valido = false;
    if(!validarTexto(campoLugarEncuentro, "El lugar de encuentro", 3, 100)) valido = false;
    if(!validarTexto(campoDetalleEncuentro, "El detalle del encuentro", 3, 100)) valido = false;

    if(!campoTitulo.classList.contains("campo-invalido")){
        const repetido = viajes.some(function(v){
            return v.titulo.toLowerCase() === campoTitulo.value.trim().toLowerCase()
                && v.empresa === campoEmpresa.value
                && String(v.id) !== campoId.value;
        });
        if(repetido && campoEmpresa.value !== ""){
            mostrarError(campoTitulo, "Esta empresa ya tiene un paquete con ese nombre.");
            valido = false;
        }
    }

    if(!validarSelect(campoEmpresa, "Selecciona una empresa organizadora.")) valido = false;
    if(!validarSelect(campoRegion, "Selecciona una región.")) valido = false;

    if(!validarSelect(
        campoGuiaNombre,
        guias.length === 0 ? "Primero registra un guía en el módulo Guías." : "Selecciona un guía."
    )) valido = false;

    const diasTexto = campoDias.value.trim();
    if(diasTexto === ""){
        mostrarError(campoDias, "Ingresa una duración válida en días.");
        valido = false;
    } else if(!/^\d+$/.test(diasTexto)){
        mostrarError(campoDias, "La duración debe ser un número entero.");
        valido = false;
    } else if(Number(diasTexto) < 1 || Number(diasTexto) > 30){
        mostrarError(campoDias, "La duración debe estar entre 1 y 30 días.");
        valido = false;
    }

    const precioTexto = campoPrecio.value.trim();
    if(precioTexto === ""){
        mostrarError(campoPrecio, "Ingresa un precio válido.");
        valido = false;
    } else if(!/^\d+(\.\d{1,2})?$/.test(precioTexto)){
        mostrarError(campoPrecio, "El precio debe ser positivo y con máximo 2 decimales.");
        valido = false;
    } else if(Number(precioTexto) <= 0 || Number(precioTexto) > 10000){
        mostrarError(campoPrecio, "El precio debe estar entre $0.01 y $10000.");
        valido = false;
    }

    const imagen = campoImagen.value.trim();
    if(imagen === ""){
        mostrarError(campoImagen, "La URL de la foto principal es obligatoria.");
        valido = false;
    } else if(!urlValida(imagen)){
        mostrarError(campoImagen, "Ingresa una URL válida que empiece con http:// o https://");
        valido = false;
    }

    const urls = campoImagenes.value.split("\n").map(function(u){ return u.trim(); }).filter(function(u){ return u.length > 0; });

    if(urls.length === 0){
        mostrarError(campoImagenes, "Ingresa las URLs de las 4 fotos de galería.");
        valido = false;
    } else if(urls.length !== 4){
        mostrarError(campoImagenes, `Debes ingresar exactamente 4 URLs (ingresaste ${urls.length}).`);
        valido = false;
    } else {
        const malaIndice = urls.findIndex(function(u){ return !urlValida(u); });
        if(malaIndice !== -1){
            mostrarError(campoImagenes, `La URL de la línea ${malaIndice + 1} no es válida.`);
            valido = false;
        }
    }

    const actividades = campoActividades.value.split(",").map(function(a){ return a.trim(); }).filter(function(a){ return a.length > 0; });

    if(actividades.length === 0){
        mostrarError(campoActividades, "Ingresa al menos una actividad, separadas por coma.");
        valido = false;
    } else if(actividades.length > 10){
        mostrarError(campoActividades, "Máximo 10 actividades.");
        valido = false;
    } else if(actividades.some(function(a){ return a.length < 2 || a.length > 40; })){
        mostrarError(campoActividades, "Cada actividad debe tener entre 2 y 40 caracteres.");
        valido = false;
    }

    return valido;
}

todosLosCampos.forEach(function(campo){
    const evento = campo.tagName === "SELECT" ? "change" : "input";
    campo.addEventListener(evento, function(){
        campo.classList.remove("campo-invalido");
        document.getElementById("error-" + campo.id).textContent = "";
    });
});

form.addEventListener("submit", function (e){
    e.preventDefault();

    if(!validarFormulario()){
        mostrarMensaje("Revisa los campos señalados antes de continuar.", "error");
        return;
    }

    const diasVal = parseInt(campoDias.value);
    const nochesVal = Math.max(0, diasVal - 1);

    const imagenesArray = campoImagenes.value
        .split("\n")
        .map(url => url.trim())
        .filter(url => url.length > 0);

    const actividadesArray = campoActividades.value
        .split(",")
        .map(act => act.trim())
        .filter(act => act.length > 0);

    const datosViaje = {
        titulo: campoTitulo.value.trim(),
        empresa: campoEmpresa.value,
        ubicacion: campoUbicacion.value.trim(),
        region: campoRegion.value,
        dias: diasVal,
        noches: nochesVal,
        precio: parseFloat(campoPrecio.value),
        imagen: campoImagen.value.trim(),
        imagenes: imagenesArray.length > 0 ? imagenesArray : [campoImagen.value.trim()],
        subtitulo: campoSubtitulo.value.trim(),
        descripcion: campoDescripcion.value.trim(),
        actividades: actividadesArray,
        puntoEncuentro: {
            lugar: campoLugarEncuentro.value.trim(),
            detalle: campoDetalleEncuentro.value.trim()
        },
        guiaId: Number(campoGuiaNombre.value)
    };


    if(campoId.value){
        const v = viajes.find(item => item.id == campoId.value);
        Object.assign(v, datosViaje);
    } else{
        const nuevoId = viajes.length ? Math.max(...viajes.map(v => v.id)) + 1 : 1;
        viajes.push({ id: nuevoId, ...datosViaje });
    }

    guardarEnStorage();
    mostrarTabla();
    limpiarFormulario();
    mostrarMensaje("El viaje se guardó correctamente.", "exito");
});

btnCerrarSesion.addEventListener("click", function() {
    if(confirm("¿Deseas cerrar sesión?")){
        localStorage.removeItem("sesion");
        window.location.href = "../../index.html";
    }
});

function editar(id) {
    const v = viajes.find(item => item.id === id);

    campoId.value = v.id;
    campoTitulo.value = v.titulo;
    campoEmpresa.value = v.empresa;
    campoUbicacion.value = v.ubicacion;
    campoRegion.value = v.region;
    campoDias.value = v.dias;
    campoPrecio.value = v.precio;
    campoImagen.value = v.imagen;
    campoImagenes.value = v.imagenes.join("\n");
    campoSubtitulo.value = v.subtitulo;
    campoDescripcion.value = v.descripcion;
    campoActividades.value = v.actividades.join(", ");
    campoLugarEncuentro.value = v.puntoEncuentro.lugar;
    campoDetalleEncuentro.value = v.puntoEncuentro.detalle;
    campoGuiaNombre.value = v.guiaId ?? "";

    tituloForm.textContent = "Editar viaje";
    subtituloForm.textContent = "Modificando registro " + formatearId(v.id);
    btnGuardar.textContent = "Actualizar";
    btnCancelar.hidden = false;
    limpiarErrores();
}

function eliminar(id){
    if(confirm("¿Seguro que deseas eliminar este registro?")){
        viajes = viajes.filter(v => v.id !== id);
        guardarEnStorage();
        mostrarTabla();
        limpiarFormulario();
    }
}

function limpiarFormulario(){
    form.reset();
    campoId.value = "";
    tituloForm.textContent = "Nuevo viaje";
    subtituloForm.textContent = "Completa todos los campos requeridos.";
    btnGuardar.textContent = "Guardar";
    btnCancelar.hidden = true;
    limpiarErrores();
}

btnLimpiar.addEventListener("click", limpiarFormulario);
btnCancelar.addEventListener("click", limpiarFormulario);
buscador.addEventListener("input", mostrarTabla);

mostrarTabla(); 
cargarGuias();