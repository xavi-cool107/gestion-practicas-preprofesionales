// lee un arreglo de localStorage, si está dañado devuelve vacío
function leerLista(clave) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(valor) ? valor : [];
  } catch (error) {
    return [];
  }
}

// arreglos de empresas y convenios (vienen de localStorage)
let empresas = leerLista("empresas");
let convenios = leerLista("convenios");
// id de la empresa que se está editando (null = empresa nueva)
let empresaEditar = null;

// elementos de la página que uso seguido
const formEmpresa = document.getElementById("formEmpresa");
const formConvenio = document.getElementById("formConvenio");
const formBuscar = document.getElementById("formBuscar");
const selectEmpresa = document.getElementById("empresaConvenio");

// guarda empresas y convenios en el navegador (localStorage)
function guardarDatos() {
  localStorage.setItem("empresas", JSON.stringify(empresas));
  localStorage.setItem("convenios", JSON.stringify(convenios));
}

// aviso verde (éxito) o rojo (error) dentro del contenedor con ese id
function mostrarMensaje(id, texto, tipo) {
  const contenedor = document.getElementById(id);

  if (!contenedor) {
    return;
  }

  const aviso = document.createElement("p");
  aviso.className = "aviso " + (tipo === "error" ? "aviso-error" : "aviso-exito");
  aviso.textContent = texto;
  contenedor.replaceChildren(aviso);
}

function limpiarMensaje(id) {
  const contenedor = document.getElementById(id);

  if (contenedor) {
    contenedor.replaceChildren();
  }
}

// compara hoy con las fechas del convenio: vigente, vencido o pendiente
function consultarVigencia(convenio) {
  if (!convenio) {
    return "Sin convenio";
  }

  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  // fecha de hoy como texto aaaa-mm-dd para poder compararla
  const hoy = anio + "-" + mes + "-" + dia;

  if (hoy < convenio.fechaInicio) {
    return "Pendiente";
  }

  if (hoy > convenio.fechaFin) {
    return "Vencido";
  }

  return "Vigente";
}

// color de la etiqueta según la vigencia
function claseVigencia(vigencia) {
  if (vigencia === "Vigente") {
    return "etiqueta-verde";
  }

  if (vigencia === "Vencido") {
    return "etiqueta-roja";
  }

  if (vigencia === "Pendiente") {
    return "etiqueta-amarilla";
  }

  return "etiqueta-neutra";
}

// de aquí hasta crearCeldaAcciones: piezas para armar las filas de las tablas con js
function crearEtiqueta(vigencia) {
  const etiqueta = document.createElement("span");
  etiqueta.className = "etiqueta " + claseVigencia(vigencia);
  etiqueta.textContent = vigencia;
  return etiqueta;
}

function crearCelda(fila, contenido) {
  const celda = document.createElement("td");
  celda.textContent = contenido;
  fila.appendChild(celda);
  return celda;
}

function crearBoton(texto, clase, accion) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.className = clase;
  boton.addEventListener("click", accion);
  return boton;
}

// abrir y cerrar las ventanas (dialog)
function abrirModal(id) {
  const ventana = document.getElementById(id);

  if (ventana && !ventana.open) {
    ventana.showModal();
  }
}

function cerrarModal(id) {
  const ventana = document.getElementById(id);

  if (ventana && ventana.open) {
    ventana.close();
  }
}

function crearCeldaAcciones(botones) {
  const celda = document.createElement("td");
  celda.className = "acciones";
  const grupo = document.createElement("div");
  grupo.className = "acciones-celda";
  botones.forEach(function (boton) {
    grupo.appendChild(boton);
  });
  celda.appendChild(grupo);
  return celda;
}

// registro y edición de empresas
formEmpresa.addEventListener("submit", function (evento) {
  evento.preventDefault();

  // armo el objeto empresa con lo que escribió el usuario
  const empresa = {
    // id nuevo si es empresa nueva, si se edita se queda el mismo
    id: empresaEditar === null ? Date.now() : empresaEditar,
    ruc: document.getElementById("ruc").value.trim(),
    razonSocial: document.getElementById("razonSocial").value.trim(),
    nombreComercial: document.getElementById("nombreComercial").value.trim(),
    actividad: document.getElementById("actividad").value.trim(),
    tipoEmpresa: document.getElementById("tipoEmpresa").value,
    ciudad: document.getElementById("ciudad").value.trim(),
    direccion: document.getElementById("direccion").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    correo: document.getElementById("correo").value.trim(),
    representante: document.getElementById("representante").value.trim(),
    contacto: document.getElementById("contacto").value.trim(),
    telefonoContacto: document.getElementById("telefonoContacto").value.trim(),
    estado: document.getElementById("estado").value,
    observaciones: document.getElementById("observaciones").value.trim()
  };

  // no se puede repetir el ruc
  const repetido = empresas.some(function (registro) {
    return registro.ruc === empresa.ruc && registro.id !== empresaEditar;
  });

  if (repetido) {
    mostrarMensaje("mensajeEmpresa", "Ya existe una empresa registrada con ese RUC.", "error");
    return;
  }

  // null = es nueva (push), si no reemplazo la que se editaba
  if (empresaEditar === null) {
    empresas.push(empresa);
    mostrarMensaje("mensajePagina", "Empresa registrada correctamente.", "exito");
  } else {
    const indice = empresas.findIndex(function (registro) {
      return registro.id === empresaEditar;
    });

    empresas[indice] = empresa;
    mostrarMensaje("mensajePagina", "Empresa actualizada correctamente.", "exito");
  }

  // guardo y vuelvo a dibujar las tablas
  guardarDatos();
  mostrarEmpresas();
  cargarEmpresas();
  mostrarConvenios();
  cerrarModal("formulario-empresa");
});

// listado de empresas
function mostrarEmpresas(lista) {
  // si llega una lista filtrada muestro esa, si no todas
  const datos = lista || empresas;
  const tabla = document.getElementById("tablaEmpresas");
  // borro las filas y las dibujo de nuevo
  tabla.replaceChildren();

  // sin datos: una fila con el mensaje
  if (datos.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 6;
    celda.className = "tabla-vacia";
    celda.textContent = empresas.length === 0
      ? "No existen empresas registradas."
      : "No hay empresas que coincidan con la búsqueda.";
    fila.appendChild(celda);
    tabla.appendChild(fila);
  }

  // una fila por empresa
  datos.forEach(function (empresa, indice) {
    const fila = document.createElement("tr");
    const convenio = convenios.find(function (registro) {
      return registro.empresaId === empresa.id;
    });
    // la vigencia sale del convenio de esa empresa
    const vigencia = consultarVigencia(convenio);

    crearCelda(fila, indice + 1);
    crearCelda(fila, empresa.ruc);
    crearCelda(fila, empresa.razonSocial);
    crearCelda(fila, empresa.telefono);

    const celdaEstado = document.createElement("td");
    celdaEstado.appendChild(crearEtiqueta(vigencia));
    fila.appendChild(celdaEstado);

    // botones de cada fila
    fila.appendChild(crearCeldaAcciones([
      crearBoton("Editar", "boton boton-secundario boton-chico", function () {
        editarEmpresa(empresa.id);
      }),
      crearBoton("Convenio", "boton boton-secundario boton-chico", function () {
        seleccionarConvenio(empresa.id);
      }),
      crearBoton("Eliminar", "boton boton-peligro boton-chico", function () {
        eliminarEmpresa(empresa.id);
      })
    ]));

    tabla.appendChild(fila);
  });

  document.getElementById("totalEmpresas").textContent =
    "Mostrando " + datos.length + " de " + empresas.length + " empresas.";
}

// búsqueda y filtro por vigencia
function filtrarEmpresas() {
  const buscar = document.getElementById("buscar").value.toLowerCase().trim();
  const filtro = document.getElementById("filtroConvenio").value;

  const resultado = empresas.filter(function (empresa) {
    const convenio = convenios.find(function (registro) {
      return registro.empresaId === empresa.id;
    });

    const coincideBusqueda =
      empresa.ruc.includes(buscar) ||
      empresa.razonSocial.toLowerCase().includes(buscar);

    const coincideFiltro =
      filtro === "" || consultarVigencia(convenio) === filtro;

    return coincideBusqueda && coincideFiltro;
  });

  mostrarEmpresas(resultado);
}

formBuscar.addEventListener("submit", function (evento) {
  evento.preventDefault();
  filtrarEmpresas();
});

document.getElementById("buscar").addEventListener("input", filtrarEmpresas);
document.getElementById("filtroConvenio").addEventListener("change", filtrarEmpresas);

// editar empresa
function editarEmpresa(id) {
  const empresa = empresas.find(function (registro) {
    return registro.id === id;
  });

  if (!empresa) {
    return;
  }

  // paso el formulario a modo edición y relleno los campos
  empresaEditar = id;

  document.getElementById("ruc").value = empresa.ruc;
  document.getElementById("razonSocial").value = empresa.razonSocial;
  document.getElementById("nombreComercial").value = empresa.nombreComercial;
  document.getElementById("actividad").value = empresa.actividad;
  document.getElementById("tipoEmpresa").value = empresa.tipoEmpresa;
  document.getElementById("ciudad").value = empresa.ciudad;
  document.getElementById("direccion").value = empresa.direccion;
  document.getElementById("telefono").value = empresa.telefono;
  document.getElementById("correo").value = empresa.correo;
  document.getElementById("representante").value = empresa.representante;
  document.getElementById("contacto").value = empresa.contacto;
  document.getElementById("telefonoContacto").value = empresa.telefonoContacto;
  document.getElementById("estado").value = empresa.estado;
  document.getElementById("observaciones").value = empresa.observaciones;

  document.getElementById("tituloRegistro").textContent = "Editar empresa";
  document.getElementById("botonGuardar").textContent = "Actualizar empresa";

  limpiarMensaje("mensajeEmpresa");
  abrirModal("formulario-empresa");
}

// eliminar empresa y su convenio
function eliminarEmpresa(id) {
  const confirmar = confirm("¿Deseas eliminar esta empresa y su convenio asociado?");

  if (!confirmar) {
    return;
  }

  // quito la empresa y también su convenio
  empresas = empresas.filter(function (registro) {
    return registro.id !== id;
  });

  convenios = convenios.filter(function (registro) {
    return registro.empresaId !== id;
  });

  if (empresaEditar === id) {
    limpiarRegistro();
  }

  limpiarConvenio();
  guardarDatos();
  mostrarEmpresas();
  cargarEmpresas();
  mostrarConvenios();
  mostrarMensaje("mensajePagina", "Empresa eliminada correctamente.", "exito");
}

// limpiar el formulario de empresas
function limpiarRegistro(limpiarAviso) {
  empresaEditar = null;
  formEmpresa.reset();

  document.getElementById("tituloRegistro").textContent = "Registrar empresa";
  document.getElementById("botonGuardar").textContent = "Guardar empresa";

  if (limpiarAviso !== false) {
    limpiarMensaje("mensajeEmpresa");
  }
}

function nuevaEmpresa() {
  limpiarRegistro();
  abrirModal("formulario-empresa");
}

// selector de empresas para convenios
function cargarEmpresas() {
  // guardo lo elegido para no perderlo al rehacer la lista
  const seleccion = selectEmpresa.value;

  selectEmpresa.replaceChildren();

  const inicial = document.createElement("option");
  inicial.value = "";
  inicial.textContent = "Selecciona una empresa";
  selectEmpresa.appendChild(inicial);

  empresas.forEach(function (empresa) {
    const opcion = document.createElement("option");
    opcion.value = empresa.id;
    opcion.textContent = empresa.razonSocial;
    selectEmpresa.appendChild(opcion);
  });

  selectEmpresa.value = seleccion;

  if (selectEmpresa.selectedIndex === -1) {
    selectEmpresa.value = "";
  }
}

// registro y actualización de convenios
formConvenio.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const empresaId = Number(selectEmpresa.value);
  const numero = document.getElementById("numeroConvenio").value.trim();
  const fechaInicio = document.getElementById("fechaInicio").value;
  const fechaFin = document.getElementById("fechaFin").value;

  // validaciones del convenio: empresa elegida, fechas y número no repetido
  if (!empresaId) {
    mostrarMensaje("mensajeConvenio", "Selecciona la empresa del convenio.", "error");
    return;
  }

  if (fechaFin < fechaInicio) {
    mostrarMensaje(
      "mensajeConvenio",
      "La fecha de finalización no puede ser anterior a la fecha de inicio.",
      "error"
    );
    return;
  }

  const numeroRepetido = convenios.some(function (registro) {
    return registro.numero.toLowerCase() === numero.toLowerCase() &&
           registro.empresaId !== empresaId;
  });

  if (numeroRepetido) {
    mostrarMensaje("mensajeConvenio", "Ya existe un convenio con ese número.", "error");
    return;
  }

  const convenio = {
    empresaId: empresaId,
    numero: numero,
    fechaInicio: fechaInicio,
    fechaFin: fechaFin,
    condiciones: document.getElementById("condiciones").value.trim(),
    observaciones: document.getElementById("observacionesConvenio").value.trim()
  };

  // una empresa tiene un solo convenio: si ya hay uno se reemplaza
  const indice = convenios.findIndex(function (registro) {
    return registro.empresaId === empresaId;
  });

  if (indice === -1) {
    convenios.push(convenio);
  } else {
    convenios[indice] = convenio;
  }

  guardarDatos();
  mostrarConvenios();
  mostrarEmpresas();
  cerrarModal("formulario-convenio");
  mostrarMensaje("mensajePagina", "Convenio guardado correctamente.", "exito");
});

// listado de convenios
function mostrarConvenios() {
  const tabla = document.getElementById("tablaConvenios");
  tabla.replaceChildren();

  if (convenios.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 7;
    celda.className = "tabla-vacia";
    celda.textContent = "No existen convenios registrados.";
    fila.appendChild(celda);
    tabla.appendChild(fila);
    return;
  }

  convenios.forEach(function (convenio, indice) {
    const empresa = empresas.find(function (registro) {
      return registro.id === convenio.empresaId;
    });

    if (!empresa) {
      return;
    }

    const fila = document.createElement("tr");
    const vigencia = consultarVigencia(convenio);

    crearCelda(fila, indice + 1);
    crearCelda(fila, empresa.razonSocial);
    crearCelda(fila, convenio.numero);
    crearCelda(fila, convenio.fechaInicio);
    crearCelda(fila, convenio.fechaFin);

    const celdaVigencia = document.createElement("td");
    celdaVigencia.appendChild(crearEtiqueta(vigencia));
    fila.appendChild(celdaVigencia);

    fila.appendChild(crearCeldaAcciones([
      crearBoton("Editar", "boton boton-secundario boton-chico", function () {
        seleccionarConvenio(convenio.empresaId);
      }),
      crearBoton("Eliminar", "boton boton-peligro boton-chico", function () {
        eliminarConvenio(convenio.empresaId);
      })
    ]));

    tabla.appendChild(fila);
  });
}

// cargar el convenio de una empresa
function seleccionarConvenio(id) {
  limpiarConvenio();
  selectEmpresa.value = String(id);
  cargarConvenio();
  abrirModal("formulario-convenio");
}

// si la empresa elegida ya tiene convenio lo carga en el formulario
function cargarConvenio() {
  const id = Number(selectEmpresa.value);
  const convenio = convenios.find(function (registro) {
    return registro.empresaId === id;
  });

  formConvenio.reset();
  selectEmpresa.value = id === 0 ? "" : String(id);
  limpiarMensaje("mensajeConvenio");

  if (!convenio) {
    return;
  }

  document.getElementById("numeroConvenio").value = convenio.numero;
  document.getElementById("fechaInicio").value = convenio.fechaInicio;
  document.getElementById("fechaFin").value = convenio.fechaFin;
  document.getElementById("condiciones").value = convenio.condiciones;
  document.getElementById("observacionesConvenio").value = convenio.observaciones;
}

selectEmpresa.addEventListener("change", cargarConvenio);

// eliminar convenio
function eliminarConvenio(id) {
  if (!confirm("¿Deseas eliminar este convenio?")) {
    return;
  }

  convenios = convenios.filter(function (registro) {
    return registro.empresaId !== id;
  });

  guardarDatos();
  mostrarConvenios();
  mostrarEmpresas();
  limpiarConvenio();
  mostrarMensaje("mensajePagina", "Convenio eliminado correctamente.", "exito");
}

// limpiar el formulario de convenios
function limpiarConvenio() {
  formConvenio.reset();
  limpiarMensaje("mensajeConvenio");
}

// botones de acción
document.getElementById("botonNuevaEmpresa").addEventListener("click", nuevaEmpresa);
document.getElementById("botonNuevoConvenio").addEventListener("click", function () {
  limpiarConvenio();
  abrirModal("formulario-convenio");
});
document.getElementById("botonCancelarRegistro").addEventListener("click", function () {
  cerrarModal("formulario-empresa");
});
document.getElementById("botonCancelarConvenio").addEventListener("click", function () {
  cerrarModal("formulario-convenio");
});

// al cerrar cualquiera de las ventanas se limpia su formulario
document.getElementById("formulario-empresa").addEventListener("close", function () {
  limpiarRegistro();
});
document.getElementById("formulario-convenio").addEventListener("close", limpiarConvenio);

// al cargar la página dibujo las tablas
mostrarEmpresas();
cargarEmpresas();
mostrarConvenios();
