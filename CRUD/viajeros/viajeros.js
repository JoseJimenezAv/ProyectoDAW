const form = document.getElementById("formViajero");
const tabla = document.getElementById("tablaViajeros");
const buscador = document.getElementById("buscador");
const btnLimpiar = document.getElementById("btnLimpiar");
const btnCancelar = document.getElementById("btnCancelar");
const btnGuardar = document.getElementById("btnGuardar");
const tituloForm = document.getElementById("tituloForm");
const subtituloForm = document.getElementById("subtituloForm");
const campoId = document.getElementById("idViajero");
const campoNombre = document.getElementById("nombre");
const campoDocumento = document.getElementById("documento");
const campoCorreo = document.getElementById("correo");
const campoTelefono = document.getElementById("telefono");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const campoEdad = document.getElementById("edad");
const campoGenero = document.querySelectorAll('input[name="genero"]');
const mensajeForm = document.getElementById("mensajeForm");

let viajeros = JSON.parse(localStorage.getItem("viajeros")) || [];

function guardarEnStorage(){
    localStorage.setItem("viajeros", JSON.stringify(viajeros));
}

function formatearId(id){
    return "#" + String(id).padStart(3, "0");
}

function mostrarTabla(){
    const texto = buscador.value.toLowerCase();

    const lista = viajeros.filter(v =>
        v.nombre.toLowerCase().includes(texto) ||
        v.documento.toLowerCase().includes(texto) ||
        v.correo.toLowerCase().includes(texto) ||
        v.telefono.toLowerCase().includes(texto) ||
        String(v.edad || "").includes(texto) ||
        (v.genero || "").toLowerCase().includes(texto)
    );

    if(lista.length === 0){
        tabla.innerHTML = `<tr><td colspan="8" class="sin-datos">No hay registros</td></tr>`;
        return;
    }

    tabla.innerHTML = lista.map(v => `
        <tr>
            <td class="id">${formatearId(v.id)}</td>
            <td>${v.nombre}</td> 
            <td>${v.documento}</td> 
            <td>${v.correo}</td> 
            <td>${v.telefono}</td> 
            <td>${v.edad || "-"}</td>
            <td>${v.genero || "-"}</td>
            <td>
                <div class="acciones">
                    <button type="button" onclick="editar(${v.id})" title="Editar">✏️</button>
                    <button type="button" onclick="eliminar(${v.id})" title="Eliminar">🗑️</button>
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
    return (10 - (suma % 10)) % 10 === Number(c[9]);
}


function validarFormulario(){
    limpiarErrores();
    let valido = true;

    const nombre = campoNombre.value.trim();
    const documento = campoDocumento.value.trim();
    const correo = campoCorreo.value.trim();
    const telefono = campoTelefono.value.trim();
    const edadTexto = campoEdad.value.trim();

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
    } else if(viajeros.some(v => v.documento === documento && String(v.id) !== campoId.value)){
        mostrarError("error-documento", "Ya existe un viajero con esta cédula.", campoDocumento);
        valido = false;
    }

    // Correo
    if(correo === ""){
        mostrarError("error-correo", "El correo es obligatorio.", campoCorreo);
        valido = false;
    } else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)){
        mostrarError("error-correo", "Ingresa un correo válido, por ejemplo viajero@correo.com.", campoCorreo);
        valido = false;
    } else if(viajeros.some(v => v.correo.toLowerCase() === correo.toLowerCase() && String(v.id) !== campoId.value)){
        mostrarError("error-correo", "Ya existe un viajero con este correo.", campoCorreo);
        valido = false;
    }

    // Teléfono
    if(telefono === ""){
        mostrarError("error-telefono", "El teléfono es obligatorio.", campoTelefono);
        valido = false;
    } else if(!/^\d+$/.test(telefono)){
        mostrarError("error-telefono", "El teléfono solo debe contener números.", campoTelefono);
        valido = false;
    } else if(telefono.length !== 10){
        mostrarError("error-telefono", "El teléfono debe tener exactamente 10 dígitos.", campoTelefono);
        valido = false;
    } else if(!/^09\d{8}$/.test(telefono)){
        mostrarError("error-telefono", "El teléfono debe empezar con 09, por ejemplo 0990000000.", campoTelefono);
        valido = false;
    }

    // Edad
    if(edadTexto === ""){
        mostrarError("error-edad", "Ingresa una edad válida.", campoEdad);
        valido = false;
    } else if(!/^\d+$/.test(edadTexto)){
        mostrarError("error-edad", "La edad debe ser un número entero.", campoEdad);
        valido = false;
    } else if(Number(edadTexto) < 18 || Number(edadTexto) > 100){
        mostrarError("error-edad", "La edad debe estar entre 18 y 100 años.", campoEdad);
        valido = false;
    }

    // Género
    if(!Array.from(campoGenero).some(r => r.checked)){
        mostrarError("error-genero", "Selecciona un género.");
        valido = false;
    }

    return valido;
}

[campoNombre, campoDocumento, campoCorreo, campoTelefono, campoEdad].forEach(function(campo){
    campo.addEventListener("input", function(){
        campo.classList.remove("campo-invalido");
        document.getElementById("error-" + campo.id).textContent = "";
    });
});

campoGenero.forEach(function(r){
    r.addEventListener("change", function(){
        document.getElementById("error-genero").textContent = "";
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
        telefono: campoTelefono.value.trim(),
        edad: campoEdad.value,
        genero: (Array.from(campoGenero).find(r => r.checked) || {}).value || ""
    };

    if(campoId.value){
        const v = viajeros.find(item => item.id == campoId.value);
        Object.assign(v, datos);
    } else{
        const nuevoId = viajeros.length ? Math.max(...viajeros.map(v => v.id)) + 1 : 1;
        viajeros.push({ id:nuevoId, ...datos });
    }

    guardarEnStorage();
    mostrarTabla();
    limpiarFormulario();
    mostrarMensaje("El viajero se guardó correctamente.", "exito");
});

btnCerrarSesion.addEventListener("click", function() {
    if(confirm("¿Deseas cerrar sesión?")){
        localStorage.removeItem("sesion");
        window.location.href = "../../index.html"
    }
})

function editar(id) {
    const v = viajeros.find(item => item.id === id);

    campoId.value = v.id;
    campoNombre.value = v.nombre;
    campoDocumento.value = v.documento;
    campoCorreo.value = v.correo;
    campoTelefono.value = v.telefono;
    campoEdad.value = v.edad || "";
    campoGenero.forEach(r => {
        r.checked = (r.value === v.genero); 
    });

    tituloForm.textContent = "Editar viajero";
    subtituloForm.textContent = "Modificando registro " + formatearId(v.id);
    btnGuardar.textContent = "Actualizar";
    btnCancelar.hidden = false;
    limpiarErrores();
}

function eliminar(id){
    if(confirm("¿Seguro que deseas eliminar este registro?")){
        viajeros = viajeros.filter(v => v.id !== id);
        guardarEnStorage();
        mostrarTabla();
        limpiarFormulario();
    }
}

function limpiarFormulario(){
    form.reset();
    campoId.value = "";
    tituloForm.textContent = "Nuevo viajero";
    subtituloForm.textContent = "Completa todos los campos requeridos.";
    btnGuardar.textContent = "Guardar";
    btnCancelar.hidden = true;
    limpiarErrores();
}



btnLimpiar.addEventListener("click", limpiarFormulario);
btnCancelar.addEventListener("click", limpiarFormulario);
buscador.addEventListener("input", mostrarTabla);

mostrarTabla();
