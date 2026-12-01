/* CRUD de empresas*/
const CLAVE_STORAGE = "empresas";
// ---------- Referencias al DOM ----------
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const form = document.getElementById("formEmpresa");
const tituloFormulario = document.getElementById("tituloFormulario");
const btnGuardar = document.getElementById("btnGuardar");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");

const mensajeForm = document.getElementById("mensajeForm");
const tablaCuerpo = document.getElementById("tablaCuerpo");
const buscador = document.getElementById("buscador");
const contadorRegistros = document.getElementById("contadorRegistros");
const textoContador = document.getElementById("textoContador");



const campos = 
{    
    razonSocial: document.getElementById("razonSocial"),
    ruc: document.getElementById("ruc"),
    correo: document.getElementById("correo"),
    telefono: document.getElementById("telefono"),
    provincia: document.getElementById("provincia"),
    fecha: document.getElementById("fecha"),
    descripcion: document.getElementById("descripcion")
};

// Iconos fijos
const ICONO_EDITAR =    
'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>';
const ICONO_ELIMINAR =    
'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';

// ---------- Estado ----------
let empresas = cargarEmpresas();
let editandoId = null;   
// null = modo "crear"; número = modo "editar"

// /* 
//    LocalStorage    */
function cargarEmpresas() {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    if (guardado) {
        try {
            return JSON.parse(guardado);
        } catch (e) {
            return [];
        }
    }
    
    //registro de ejemplo
    const inicial = [{
        id: 1,
        razonSocial: "Andes Trek Ecuador",
        ruc: "1790012345001",
        correo: "hola@andestrek.ec",  
        telefono: "022000000",
        provincia: "Pichincha",
        tamano: "Pequeña",
        tipos: ["Aventura", "Ecoturismo"],
        fecha: "2015-03-12",
        descripcion: "Operadora de trekking y ecoturismo en los Andes ecuatorianos."
    }];
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(inicial));
    return inicial;
}

function guardarEmpresas() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(empresas));
}

function siguienteId() {
    let max = 0;
    empresas.forEach(function (e) {
        if (e.id > max) max = e.id;
    });
    return max + 1;
}

/*Validaciones*/
function mostrarError(nombre, mensaje) {
    document.getElementById("error-" + nombre).textContent = mensaje;
    if (campos[nombre]) campos[nombre].classList.add("invalido");
}

function limpiarErrores() {
    document.querySelectorAll(".error").forEach(function (el) {
        el.textContent = "";  
    });
    document.querySelectorAll(".invalido").forEach(function (el) {
        el.classList.remove("invalido");
    });
}

function fechaHoy() {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mes + "-" + dia;
}

//verificar si hay otra empresa con el mismo valor en ese campo
function estaDuplicado(campo, valor) {
    return empresas.some(function (e) {
        return e.id !== editandoId && String(e[campo]).toLowerCase() === valor.toLowerCase();
    });

}

// Devuelve los datos limpios si todo es valido, o null si hay errores
function validarFormulario() {
    limpiarErrores();
    let valido = true;
    //Razón social: obligatoria, 3 a 80 caracteres, sin duplicados ---
    const razonSocial = campos.razonSocial.value.trim().replace(/\s+/g, " ");
    if (razonSocial === "") {
        mostrarError("razonSocial", "La razón social es obligatoria.");
        valido = false;
    } else if (razonSocial.length < 3 || razonSocial.length > 80) {
        mostrarError("razonSocial", "Debe tener entre 3 y 80 caracteres.");
        valido = false;
    } else if (estaDuplicado("razonSocial", razonSocial)) {
        mostrarError("razonSocial", "Ya existe una empresa con esa razón social.");
        valido = false;
    }


    const ruc = campos.ruc.value.trim();
    if (ruc === "") {
        mostrarError("ruc", "El RUC es obligatorio.");
        valido = false;
    } else if (!/^\d{13}$/.test(ruc)) {
        mostrarError("ruc", "El RUC debe tener exactamente 13 dígitos numéricos.");
        valido = false;
    }
    else {
        const codigoProvincia = parseInt(ruc.slice(0, 2), 10);
        const provinciaValida = (codigoProvincia >= 1 && codigoProvincia <= 24) || codigoProvincia === 30;
        if (!provinciaValida) {
            mostrarError("ruc", "Los dos primeros dígitos deben estar entre 01 y 24 (o 30).");
            valido = false;
        }
        else if (ruc.slice(10) !== "001") {
            mostrarError("ruc", "El RUC debe terminar en 001.");
            valido = false;
        } 
        else if (estaDuplicado("ruc", ruc)) {
            mostrarError("ruc", "Ya existe una empresa con ese RUC.");
            valido = false;
        }
    }
    
    // --- Correo formato válido ---    
    const correo = campos.correo.value.trim().toLowerCase();
    if (correo === "") {
        mostrarError("correo", "El correo es obligatorio.");
        valido = false;
    }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
        mostrarError("correo", "Ingresa un correo válido, por ejemplo: contacto@empresa.ec");
        valido = false;
    }

    // --- Teléfono celular (09 + 8 dígitos) o convencional ---
    const telefono = campos.telefono.value.replace(/[\s-]/g, "");
    if (telefono === "") {
        mostrarError("telefono", "El teléfono es obligatorio.");
        valido = false;
    } 
    else if (!/^(09\d{8}|0[2-7]\d{7})$/.test(telefono)) {
        mostrarError("telefono", "Celular: 09XXXXXXXX (10 dígitos). Convencional: 0X XXX XXXX (9 dígitos).");
        valido = false;
    }
    
    // --- Provincia debe elegirse una opción ---
    const provincia = campos.provincia.value;
    if (provincia === "") {
        mostrarError("provincia", "Selecciona una provincia.");
        valido = false;
    }

    // --- Tamaño: un radio seleccionado ---
    const radioTamano = form.querySelector('input[name="tamano"]:checked');
    const tamano = radioTamano ? radioTamano.value : "";
    if (tamano === "") {
        mostrarError("tamano", "Selecciona el tamaño de la empresa.");
        valido = false;
    }   
     // --- Tipos de viaje: al menos un checkbox ---    
     
    const tipos = Array.from(form.querySelectorAll('input[name="tipos"]:checked')).map(function (c) {
        return c.value;
    });
    
    if (tipos.length === 0) {
        mostrarError("tipos", "Selecciona al menos un tipo de viaje.");
        valido = false;
    }
    
    // --- Fecha de fundación: obligatoria, desde 1900 y no futura ---
    const fecha = campos.fecha.value;
    if (fecha === "") {
        mostrarError("fecha", "La fecha de fundación es obligatoria.");
        valido = false;
    }
    else if (fecha < "1900-01-01") {
        mostrarError("fecha", "La fecha no puede ser anterior a 1900.");
        valido = false;
    } else if (fecha > fechaHoy()) {
        mostrarError("fecha", "La fecha no puede ser futura.");
        valido = false;
    }
    
    // --- Descripción: 20 a 300 caracteres ---
    const descripcion = campos.descripcion.value.trim();
    if (descripcion === "") {
        mostrarError("descripcion", "La descripción es obligatoria.");
        valido = false;   
     } else if (descripcion.length < 20) {
        mostrarError("descripcion", "Escribe al menos 20 caracteres (llevas " + descripcion.length + ").");
        valido = false;
    } else if (descripcion.length > 300) {
        mostrarError("descripcion", "Máximo 300 caracteres (llevas " + descripcion.length + ").");
        valido = false;
    }
    if (!valido) return null;
    return {
        razonSocial: razonSocial,
        ruc: ruc,
        correo: correo,
        telefono: telefono,
        provincia: provincia,
        tamano: tamano,
        tipos: tipos,
        fecha: fecha,
        descripcion: descripcion
    };
}

/*Render de la tabla*/
function crearCelda(texto, clase) {
    const td = document.createElement("td");
    td.textContent = texto;
    // textContent evita inyectar HTML
    if (clase) td.className = clase;
    return td;}function crearBotonIcono(icono, clase, titulo, accion) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-icono " + clase;
        boton.title = titulo;
        boton.setAttribute("aria-label", titulo);
        boton.insertAdjacentHTML("afterbegin", icono);
        boton.addEventListener("click", accion);
        return boton;
}

function renderTabla() {
    const texto = buscador.value.trim().toLowerCase();
    const lista = empresas.filter(function (e) {
        const contenido = [e.razonSocial, e.ruc, e.provincia, e.tamano, e.correo].join(" ").toLowerCase();
        return contenido.includes(texto);
    });
    
    tablaCuerpo.replaceChildren();
    if (lista.length === 0) {
        const fila = document.createElement("tr");
        fila.className = "fila-vacia";
        const celda = crearCelda(empresas.length === 0
            ? "No hay empresas registradas."
            : "No se encontraron resultados.");
            celda.colSpan = 7;
            fila.appendChild(celda);
            tablaCuerpo.appendChild(fila);
        }
        
    lista.forEach(function (e) {
        const fila = document.createElement("tr");
        fila.appendChild(crearCelda("#" + String(e.id).padStart(3, "0"), "col-id"));
        fila.appendChild(crearCelda(e.razonSocial));
        fila.appendChild(crearCelda(e.ruc));
        fila.appendChild(crearCelda(e.provincia));
        fila.appendChild(crearCelda(e.tamano));
        fila.appendChild(crearCelda(e.correo));
        const tdAcciones = document.createElement("td");
        const contenedor = document.createElement("div");
        contenedor.className = "acciones";
        contenedor.appendChild(crearBotonIcono(ICONO_EDITAR, "btn-editar", "Editar", function () {            
            editarEmpresa(e.id);        
        }));        
        
        contenedor.appendChild(crearBotonIcono(ICONO_ELIMINAR, "btn-eliminar", "Eliminar", function () {
            eliminarEmpresa(e.id);
        }));
        
        tdAcciones.appendChild(contenedor);
        fila.appendChild(tdAcciones);
        tablaCuerpo.appendChild(fila);
    });
    
    contadorRegistros.textContent = empresas.length;
    textoContador.textContent = empresas.length === 1 ? "registro" : "registros";
}
    
/*Crear / Actualizar */
function mostrarMensaje(texto) {
    mensajeForm.textContent = texto;
    setTimeout(function () {
        mensajeForm.textContent = "";
    }, 3000);
}

function limpiarFormulario() {
    form.reset();
    limpiarErrores();
    editandoId = null;
    tituloFormulario.textContent = "Nueva empresa";
    btnGuardar.textContent = "Guardar";
    btnCancelarEdicion.hidden = true;
}
    
form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const datos = validarFormulario();
    if (datos === null)
            return; // hay errores: no se guarda
    if (editandoId === null) {
        // crear     
        datos.id = siguienteId();
        empresas.push(datos);
        mostrarMensaje("Empresa registrada correctamente.");
    } else {
        // update
        const indice = empresas.findIndex(function (e) {
            return e.id === editandoId;
        });
        datos.id = editandoId;
        empresas[indice] = datos;
        mostrarMensaje("Empresa actualizada correctamente.");
    }

    guardarEmpresas();
    renderTabla();
    limpiarFormulario();
});

btnLimpiar.addEventListener("click", limpiarFormulario);
btnCancelarEdicion.addEventListener("click", function() {
    limpiarFormulario();
    mostrarMensaje("Edicion cancelada");
})


/*Editar (carga los datos en el formulario)*/
function editarEmpresa(id) {
    const empresa = empresas.find(function (e) {
        return e.id === id;
    });
    
    if (!empresa) return;

    limpiarErrores();
    editandoId = id;

    campos.razonSocial.value = empresa.razonSocial;
    campos.ruc.value = empresa.ruc;
    campos.correo.value = empresa.correo;
    campos.telefono.value = empresa.telefono;
    campos.provincia.value = empresa.provincia;
    campos.fecha.value = empresa.fecha;
    campos.descripcion.value = empresa.descripcion;
    
    form.querySelectorAll('input[name="tamano"]').forEach(function (radio) {
        radio.checked = (radio.value === empresa.tamano);
    });
    
    form.querySelectorAll('input[name="tipos"]').forEach(function (check) {
        check.checked = empresa.tipos.includes(check.value);
    });
    
    tituloFormulario.textContent = "Editar empresa #" + String(id).padStart(3, "0");
    btnGuardar.textContent = "Actualizar";
    campos.razonSocial.focus();

    btnCancelarEdicion.hidden = false;
}

/*Eliminar*/

function eliminarEmpresa(id) {
    const empresa = empresas.find(function (e) {
        return e.id === id;
    });
    
    if (!empresa) return;
    if (confirm('¿Eliminar la empresa "' + empresa.razonSocial + '"?')) {
        empresas = empresas.filter(function (e) {
            return e.id !== id;
        });
        guardarEmpresas();
        if (editandoId === id) limpiarFormulario();
        renderTabla();
    }
}
    
/*Búsqueda en vivo y cerrar sesión */

buscador.addEventListener("input", renderTabla);
btnCerrarSesion.addEventListener("click", function () {
    if (confirm("¿Deseas cerrar sesión?")) {
        localStorage.removeItem("sesion");
        window.location.href = "../../index.html";
    }});


// carga inicial
renderTabla();
