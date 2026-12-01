//datos
const contactos = {
    "Andes Trek EC": {telefono: "+593 99 456 7821", correo: "hola@at.ec"},
    "Baños Explorer": {telefono: "+593 98 321 4830", correo: "info@banosexplorer.ec"},
    "Kawsay Travel": {telefono: "+593 99 876 1203", correo: "reservas@kawsay.ec"},
    "Costa Viva": {telefono: "+593 98 765 7321", correo: "contacto@costaviva.ec"},
    "Islas Conscientes": {telefono: "+593 98 765 4321", correo: "hola@islasconscientes.ec"},
    "MoviEC": {telefono: "+593 99 112 3344", correo: "transporte@movi.ec"}
}

const ICONO_TELEFONO =
  '<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

  const ICONO_CORREO =
  '<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';

  function crearLinea(icono, texto){
    const linea = document.createElement("p");
    linea.insertAdjacentHTML("afterbegin", icono);
    const span = document.createElement("span");
    span.textContent = texto;
    linea.appendChild(span);
    return linea;
  }

  function crearPanel(nombre){
    const datos = contactos[nombre];
    const panel = document.createElement("div");
    panel.className = "company-contact";

    if(datos){
        panel.appendChild(crearLinea(ICONO_TELEFONO, datos.telefono));
        panel.appendChild(crearLinea(ICONO_CORREO, datos.correo));
    }else{
        const aviso = document.createElement("p");
        aviso.textContent = "Contacto no disponible";
        panel.appendChild(aviso);
    }
    return panel;
  }

  document.querySelectorAll(".company-card").forEach(function(tarjeta){
    const boton = tarjeta.querySelector(".btn");
    const nombre = tarjeta.querySelector("h3").textContent.trim();

    boton.setAttribute("aria-expanded", "false");

    boton.addEventListener("click", function (){
        let panel = tarjeta.querySelector(".company-contact");
        if(!panel){
            panel = crearPanel(nombre);
            tarjeta.insertBefore(panel, boton);
        }


        const visible = panel.classList.toggle("visible");
        boton.textContent = visible ? "Ocultar contacto" : "Ver contacto";
        boton.setAttribute("aria-expanded", String(visible));
    })
  })




  //filtro de provincia y contador
  const tarjetas = document.querySelectorAll(".company-card");
  const filtroProvincia = document.getElementById("filtroProvincia");
  const contadorEmpresas = document.getElementById("contadorEmpresas");
  const textoContador = document.getElementById("textoContador");

  function provinciaDe(tarjeta){
    return tarjeta.querySelector(".location").textContent.split(",")[0].trim();
  }

  const provincias = Array.from(new Set(Array.from(tarjetas).map(provinciaDe))).sort(function(a,b){return a.localeCompare(b, "es");});


  //llenar el selector con provincia
  provincias.forEach(function(provincia){
    const opcion = document.createElement("option");
    opcion.value = provincia;
    opcion.textContent = provincia;
    filtroProvincia.appendChild(opcion);

  });

  function filtrarEmpresas(){
    const seleccionada = filtroProvincia.value;
    let visibles = 0;

    tarjetas.forEach(function(tarjeta){
      const coincide = seleccionada === "" || provinciaDe(tarjeta) === seleccionada;
      tarjeta.hidden = !coincide;
      if(coincide) visibles++;
    });

    contadorEmpresas.textContent = visibles;
    textoContador.textContent = visibles === 1 ? "empresa encontrada" : "empresas encontradas";
  }

  filtroProvincia.addEventListener("change", filtrarEmpresas);
  filtrarEmpresas();