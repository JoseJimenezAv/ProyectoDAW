const form = document.getElementById("formGuia");
const tabla = document.getElementById("tablaGuia");
const buscador = document.getElementById("buscador");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnCancelar = document.getElementById("btnCancelar");
const btnGuardar = document.getElementById("btnGuardar");
const tituloForm = document.getElementById("tituloForm");
const subtituloForm = document.getElementById("subtituloForm");
const campoId = document.getElementById("idGuia");
const campoNombre = document.getElementById("nombre");
const campoDocumento = document.getElementById("documento");
const campoCorreo = document.getElementById("correo");
const campoEspecialidad = document.getElementById("especialidad");
const campoIdiomas = document.querySelectorAll('input[name="idiomas"]');
const campoNivel = document.querySelectorAll('input[name="nivel"]');
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const mensajeForm = document.getElementById("mensajeForm");

let guias = JSON.parse(localStorage.getItem("guias")) || [];

function guardarEnStorage(){
    localStorage.setItem("guias", JSON.stringify(guias));
}

function formatearId(id){
    return "#" + String(id).padStart(3, "0");
}

function mostrarTabla(){
    const texto = buscador.value.toLowerCase();

    const lista = guias.filter(g => 
        g.nombre.toLowerCase().includes(texto) ||
        g.documento.toLowerCase().includes(texto) ||
        g.correo.toLowerCase().includes(texto) ||
        g.especialidad.toLowerCase().includes(texto) ||
        (g.nivel || "").toLowerCase().includes(texto) ||
        g.idiomas.toLowerCase().includes(texto)
    );

    if(lista.length === 0){
        tabla.innerHTML = `<tr><td colspan="8" class="sin-datos">No hay registros</td></tr>`;
        return;
    }

    tabla.innerHTML = lista.map(g => `
        <tr>
            <td class="id">${formatearId(g.id)}</td>
            <td>${g.nombre}</td>
            <td>${g.documento}</td>
            <td>${g.correo}</td>
            <td>${g.especialidad}</td>
            <td>${g.nivel || "-"}</td>
            <td>${g.idiomas}</td>
            <td>
                <div class="acciones">
                    <button type="button" onclick="editar(${g.id})" title="Editar">✏️</button>
                    <button type="button" onclick="eliminar(${g.id})" title="Eliminar">🗑️</button>
                </div>
            </td>
        </tr>`).join("");
}

function mostrarError(idError, mensaje, campo){
    const small = document.getElementById(idError);
    if(small) small.textContent = mensaje;
    if(campo) campo.classList.add("campo-invalido");
}

function limpiarErrores(){
    document.querySelectorAll(".error-campo").forEach(function(e){
        e.textContent = "";
    });
    document.querySelectorAll(".campo-invalido").forEach(function(c){
        c.classList.remove("campo-invalido");
    });
    mensajeForm.textContent = "";
    mensajeForm.className = "mensaje-form";
}

function mostrarMensaje(texto, tipo){
    mensajeForm.textContent = texto;
    mensajeForm.className = "mensaje-form " + tipo;
}

function cedulaValida(c){
    if(!/^\d{10}$/.test(c)) return false;

    const provincia = Number(c.slice(0, 2));
    if((provincia < 1 || provincia > 24) && provincia !== 30) return false;
    if(Number(c[2]) > 5) return false;

    let suma = 0;
    for(let i = 0; i < 9; i++){
        let n = Number(c[i]);
        if(i % 2 === 0){
            n *= 2;
            if(n > 9) n -= 9;
        }
        suma += n;
    }
    const verificador = (10 - (suma % 10)) % 10;
    return verificador === Number(c[9]);
}

function validarFormulario(){
    limpiarErrores();
    let valido = true;

    const nombre = campoNombre.value.trim();
    const documento = campoDocumento.value.trim();
    const correo = campoCorreo.value.trim();

    // Nombre
    if(nombre === ""){
        mostrarError("error-nombre", "El nombre completo es obligatorio.", campoNombre);
        valido = false;
    } else if(!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+(\s+[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)+$/.test(nombre)){
        mostrarError("error-nombre", "Ingresa nombre y apellido, solo con letras y espacios.", campoNombre);
        valido = false;
    } else if(nombre.length < 5 || nombre.length > 60){
        mostrarError("error-nombre", "El nombre debe tener entre 5 y 60 caracteres.", campoNombre);
        valido = false;
    }
    
    // Cédula
    if(documento === ""){
        mostrarError("error-documento", "La cédula es obligatoria.", campoDocumento);
        valido = false;
    } else if(!/^\d+$/.test(documento)){
        mostrarError("error-documento", "La cédula solo debe contener números.", campoDocumento);
        valido = false;
    } else if(documento.length !== 10){
        mostrarError("error-documento", "La cédula debe tener exactamente 10 dígitos.", campoDocumento);
        valido = false;
    } else if(!cedulaValida(documento)){
        mostrarError("error-documento", "La cédula ingresada no es válida.", campoDocumento);
        valido = false;
    } else if(guias.some(g => g.documento === documento && String(g.id) !== campoId.value)){
        mostrarError("error-documento", "Ya existe un guía con esta cédula.", campoDocumento);
        valido = false;
    }
    
    // Correo
    if(correo === ""){
        mostrarError("error-correo", "El correo es obligatorio.", campoCorreo);
        valido = false;
    } else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)){
        mostrarError("error-correo", "Ingresa un correo válido, por ejemplo guia@correo.com.", campoCorreo);
        valido = false;
    } else if(guias.some(g => g.correo.toLowerCase() === correo.toLowerCase() && String(g.id) !== campoId.value)){
        mostrarError("error-correo", "Ya existe un guía con este correo.", campoCorreo);
        valido = false;
    }

    // Especialidad
    if(campoEspecialidad.value === ""){
        mostrarError("error-especialidad", "Selecciona una especialidad.", campoEspecialidad);
        valido = false;
    }

    // Idiomas
    const idiomasMarcados = Array.from(campoIdiomas).filter(cb => cb.checked);
    if(idiomasMarcados.length === 0){
        mostrarError("error-idiomas", "Selecciona al menos un idioma.");
        valido = false;
    }

    // Nivel
    const nivel = Array.from(campoNivel).find(r => r.checked);
    if(!nivel){
        mostrarError("error-nivel", "Selecciona un nivel de experiencia.");
        valido = false;
    } else if(nivel.value === "Avanzado" && idiomasMarcados.length < 2){
        // Regla de negocio: un guía avanzado debe manejar al menos 2 idiomas
        mostrarError("error-nivel", "Un guía avanzado debe dominar al menos 2 idiomas.");
        valido = false;
    }

    return valido;
}

[campoNombre, campoDocumento, campoCorreo, campoEspecialidad].forEach(function(campo){
    const evento = campo.tagName === "SELECT" ? "change" : "input";
    campo.addEventListener(evento, function(){
        campo.classList.remove("campo-invalido");
        document.getElementById("error-" + campo.id).textContent = "";
    });
});

campoIdiomas.forEach(function(cb){
    cb.addEventListener("change", function(){
        document.getElementById("error-idiomas").textContent = "";
        document.getElementById("error-nivel").textContent = "";
    });
});

campoNivel.forEach(function(r){
    r.addEventListener("change", function(){
        document.getElementById("error-nivel").textContent = "";
    });
});

form.addEventListener("submit", function (e){
    e.preventDefault();

    if(!validarFormulario()){
        mostrarMensaje("Revisa los campos señalados antes de continuar.", "error");
        return;
    }

    const datos = {
        nombre: campoNombre.value.trim(),
        documento: campoDocumento.value.trim(),
        correo: campoCorreo.value.trim(),
        especialidad: campoEspecialidad.value.trim(),
        nivel: (Array.from(campoNivel).find(r => r.checked) || {}).value || "",
        idiomas: Array.from(campoIdiomas).filter(cb => cb.checked).map(cb => cb.value).join(", ")
    };

    if(campoId.value){
        const g = guias.find(item => item.id == campoId.value);
        Object.assign(g, datos);
    } else{
        const nuevoId = guias.length ? Math.max(...guias.map( g => g.id)) + 1 : 1;
        guias.push({ id:nuevoId, ...datos});
    }

    guardarEnStorage();
    mostrarTabla();
    limpiarFormulario();
    mostrarMensaje("El guía se guardó correctamente.", "exito");
});

btnCerrarSesion.addEventListener("click", function() {
    if(confirm("¿Deseas cerrar sesión?")){
        localStorage.removeItem("sesion");
        window.location.href = "../../index.html"
    }
})

function editar(id){
    const g = guias.find(item => item.id === id);

    campoId.value = g.id;
    campoNombre.value = g.nombre;
    campoDocumento.value = g.documento;
    campoCorreo.value = g.correo;
    campoEspecialidad.value = g.especialidad;
    const marcados = g.idiomas ? g.idiomas.split(", ") : [];
    campoNivel.forEach(r => {
        r.checked = (r.value === g.nivel);
    });
    campoIdiomas.forEach(cb => {
        cb.checked = marcados.includes(cb.value);
    });

    tituloForm.textContent = "Editar guía";
    subtituloForm.textContent = "Modificando registro " + formatearId(g.id);
    btnGuardar.textContent = "Actualizar";
    btnCancelar.hidden = false;
    limpiarErrores();
}

function eliminar(id){
    if(confirm("¿Seguro que deseas eliminar este registro?")){
        guias = guias.filter(g => g.id !== id);
        guardarEnStorage();
        mostrarTabla();
        limpiarFormulario();
    }
}

function limpiarFormulario(){
    form.reset();
    campoId.value = "";
    tituloForm.textContent = "Nuevo guía";
    subtituloForm.textContent = "Completa todos los campos requeridos.";
    btnGuardar.textContent = "Guardar";
    btnCancelar.hidden = true;
    limpiarErrores();
}

btnLimpiar.addEventListener("click", limpiarFormulario);
btnCancelar.addEventListener("click", limpiarFormulario);
buscador.addEventListener("input", mostrarTabla);

mostrarTabla();