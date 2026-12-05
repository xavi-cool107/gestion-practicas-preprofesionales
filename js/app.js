// cuando carga la página reviso el acceso y luego activo cada parte
document.addEventListener("DOMContentLoaded", function () {
  if (!verificarAcceso()) {
    return;
  }

  iniciarMenuLateral();
  iniciarSesion();
  iniciarPestanas();
  iniciarFiltros();
  iniciarFormulariosDemo();
  iniciarValidacionReportes();
  iniciarEliminacionFilas();
  iniciarCambioFilas();
  iniciarAnulacionFilas();
  iniciarImpresion();
  precargarEstudiante();
  iniciarVentanas();
  abrirVentanaDesdeUrl();
  iniciarEdicionFilas();
  iniciarDetalleEstudiante();
});

// menú lateral en pantallas pequeñas
function iniciarMenuLateral() {
  const boton = document.getElementById("botonMenu");
  const fondo = document.getElementById("sidebarFondo");

  if (!boton) {
    return;
  }

  // abre o cierra el menú (clase menu-abierto en el body)
  function alternar(abrir) {
    document.body.classList.toggle("menu-abierto", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
  }

  boton.addEventListener("click", function () {
    alternar(!document.body.classList.contains("menu-abierto"));
  });

  if (fondo) {
    fondo.addEventListener("click", function () {
      alternar(false);
    });
  }

  // con Esc se cierra el menú
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      alternar(false);
    }
  });

  document.querySelectorAll(".sidebar-nav a").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
      alternar(false);
    });
  });

  // si la pantalla se agranda el menú se cierra solo
  window.addEventListener("resize", function () {
    if (window.innerWidth > 980) {
      alternar(false);
    }
  });
}

// control de acceso por rol
function verificarAcceso() {
  // rol guardado al hacer login (coordinador o estudiante)
  const rolSesion = sessionStorage.getItem("rol");
  const enPages = /\/pages\//.test(window.location.pathname);
  const prefijo = enPages ? "../" : "";
  // rol que puede ver esta página (data-rol-pagina en el body)
  const rolPagina = document.body.dataset.rolPagina || "coordinador";

  // sin sesión: de vuelta al login
  if (!rolSesion) {
    window.location.replace(prefijo + "index.html");
    return false;
  }

  if (rolSesion !== "coordinador" && rolSesion !== "estudiante") {
    sessionStorage.removeItem("rol");
    sessionStorage.removeItem("nombre");
    window.location.replace(prefijo + "index.html");
    return false;
  }

  // entró a una página de otro rol: lo mando a la suya
  if (rolSesion !== rolPagina) {
    const destino = rolSesion === "estudiante"
      ? (enPages ? "mi-informacion.html" : "pages/mi-informacion.html")
      : prefijo + "dashboard.html";

    window.location.replace(destino);
    return false;
  }

  return true;
}

// sesión simulada (sessionStorage)
function iniciarSesion() {
  // nombres de respaldo por si no hay nombre en sessionStorage
  const nombresPorRol = {
    coordinador: "Coordinación de Prácticas",
    estudiante: "Carlos Andrés Mendoza"
  };

  const rol = sessionStorage.getItem("rol") || document.body.dataset.rolPagina || "coordinador";
  const nombre = sessionStorage.getItem("nombre") || nombresPorRol[rol] || "Usuario";
  const etiquetaRol = rol === "estudiante" ? "Estudiante" : "Coordinador";

  // pongo nombre, rol e iniciales en la barra de arriba
  document.querySelectorAll("[data-usuario-nombre]").forEach(function (elemento) {
    elemento.textContent = nombre;
  });

  document.querySelectorAll("[data-usuario-rol]").forEach(function (elemento) {
    elemento.textContent = etiquetaRol;
  });

  document.querySelectorAll("[data-usuario-iniciales]").forEach(function (elemento) {
    elemento.textContent = obtenerIniciales(nombre);
  });

  // al cerrar sesión se borran los datos guardados
  document.querySelectorAll("[data-cerrar-sesion]").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
      sessionStorage.removeItem("rol");
      sessionStorage.removeItem("nombre");
    });
  });
}

// saca las 2 primeras iniciales (Carlos Andrés -> CA)
function obtenerIniciales(nombre) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(function (palabra) {
      return palabra.charAt(0).toUpperCase();
    })
    .join("");
}

// pestañas accesibles
function iniciarPestanas() {
  document.querySelectorAll("[data-pestanas]").forEach(function (contenedor) {
    const botones = Array.from(contenedor.querySelectorAll('[role="tab"]'));
    const lista = contenedor.querySelector('[role="tablist"]');

    botones.forEach(function (boton) {
      boton.addEventListener("click", function () {
        activarPestanaEn(contenedor, boton.dataset.pestana);
      });
    });

    if (lista) {
      lista.addEventListener("keydown", function (evento) {
        const actual = botones.indexOf(document.activeElement);

        if (actual === -1) {
          return;
        }

        let destino = null;

        if (evento.key === "ArrowRight") {
          destino = botones[(actual + 1) % botones.length];
        } else if (evento.key === "ArrowLeft") {
          destino = botones[(actual - 1 + botones.length) % botones.length];
        } else if (evento.key === "Home") {
          destino = botones[0];
        } else if (evento.key === "End") {
          destino = botones[botones.length - 1];
        }

        if (destino) {
          evento.preventDefault();
          destino.focus();
          activarPestanaEn(contenedor, destino.dataset.pestana);
        }
      });
    }
  });
}

function activarPestanaEn(contenedor, nombre) {
  contenedor.querySelectorAll('[role="tab"]').forEach(function (boton) {
    const activo = boton.dataset.pestana === nombre;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-selected", String(activo));
    boton.tabIndex = activo ? 0 : -1;
  });

  contenedor.querySelectorAll("[data-panel]").forEach(function (panel) {
    panel.hidden = panel.dataset.panel !== nombre;
  });
}

// permite que otros scripts cambien de pestaña
window.activarPestana = function (nombre) {
  const contenedor = document.querySelector("[data-pestanas]");

  if (contenedor) {
    activarPestanaEn(contenedor, nombre);
  }
};

// búsqueda y filtros sobre tablas estáticas
function iniciarFiltros() {
  document.querySelectorAll("form[data-filtro-tabla]").forEach(function (formulario) {
    const cuerpo = document.getElementById(formulario.dataset.filtroTabla);

    if (!cuerpo) {
      return;
    }

    const buscador = formulario.querySelector('input[type="search"]');
    const filtros = Array.from(formulario.querySelectorAll("select"));
    const contador = formulario.dataset.filtroContador
      ? document.getElementById(formulario.dataset.filtroContador)
      : null;

    // sustantivo del contador: "registros" por defecto, configurable por página
    const sustantivo = formulario.dataset.filtroNombre || "registros";

    function aplicarFiltro() {
      // lo que escribió el usuario y los filtros que eligió
      const texto = buscador ? buscador.value.trim().toLowerCase() : "";
      const seleccionados = filtros
        .map(function (select) { return select.value.trim().toLowerCase(); })
        .filter(Boolean);

      let visibles = 0;
      const filas = Array.from(cuerpo.rows);

      // reviso fila por fila, las que no coinciden se ocultan (hidden)
      filas.forEach(function (fila) {
        const contenido = fila.textContent.toLowerCase();

        // los selects comparan con el texto exacto de una celda,
        // así "Activo" no coincide con "Inactivo"
        const celdas = Array.from(fila.cells).map(function (celda) {
          return celda.textContent.trim().toLowerCase();
        });
        const coincideTexto = !texto || contenido.includes(texto);
        const coincideFiltros = seleccionados.every(function (valor) {
          return celdas.includes(valor);
        });
        const mostrar = coincideTexto && coincideFiltros;

        fila.hidden = !mostrar;

        if (mostrar) {
          visibles += 1;
        }
      });

      if (contador) {
        contador.textContent = "Mostrando " + visibles + " de " + filas.length + " " + sustantivo + ".";
      }
    }

    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      aplicarFiltro();
    });

    // filtra mientras se escribe o se cambia un select
    formulario.addEventListener("input", aplicarFiltro);
    formulario.addEventListener("change", aplicarFiltro);

    // una vez al inicio para que el contador salga bien
    aplicarFiltro();
  });
}

// formularios sin servidor: mensaje de confirmación
function iniciarFormulariosDemo() {
  document.querySelectorAll("form[data-demo]").forEach(function (formulario) {
    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();

      // si falta un campo obligatorio el navegador avisa y no se envía
      if (!formulario.checkValidity()) {
        formulario.reportValidity();
        return;
      }

      const contenedor = document.getElementById(formulario.dataset.demo);
      // "si" cuando la ventana se abrió con el botón Editar
      const editando = formulario.dataset.editando === "si";

      if (contenedor) {
        const aviso = document.createElement("p");
        aviso.className = "aviso aviso-exito";
        aviso.setAttribute("role", "status");
        aviso.textContent = (editando && formulario.dataset.mensajeEditar) ||
          formulario.dataset.mensaje ||
          "Registro guardado correctamente (datos de ejemplo).";
        contenedor.replaceChildren(aviso);
      }

      formulario.reset();

      // si el formulario está dentro de una ventana, se cierra al guardar
      const ventana = formulario.closest("dialog");

      if (ventana) {
        ventana.close();
      }
    });
  });
}

// validación de reportes (aprobado / rechazado)
function iniciarValidacionReportes() {
  document.querySelectorAll("[data-validar]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const fila = boton.closest("tr");
      const etiqueta = fila ? fila.querySelector(".etiqueta") : null;

      if (!etiqueta) {
        return;
      }

      const aprobado = boton.dataset.validar === "aprobado";
      const textoEtiqueta = boton.dataset.etiqueta || (aprobado ? "Aprobado" : "Rechazado");

      // cambio el color y el texto de la etiqueta
      etiqueta.className = "etiqueta " + (aprobado ? "etiqueta-verde" : "etiqueta-roja");
      etiqueta.textContent = textoEtiqueta;

      // ya resuelto: se deshabilitan los dos botones
      fila.querySelectorAll("[data-validar]").forEach(function (accion) {
        accion.disabled = true;
      });

      const mensaje = document.getElementById("mensajeReportes");

      if (mensaje) {
        const aviso = document.createElement("p");
        aviso.className = "aviso " + (aprobado ? "aviso-exito" : "aviso-error");
        aviso.setAttribute("role", "status");
        aviso.textContent = aprobado
          ? "Reporte aprobado correctamente."
          : "Reporte marcado como no aprobado.";
        mensaje.replaceChildren(aviso);
      }
    });
  });
}

// vuelve a contar las filas que se ven después de borrar o cambiar una
function refrescarFiltro(idCuerpo) {
  const formulario = document.querySelector('form[data-filtro-tabla="' + idCuerpo + '"]');

  if (formulario) {
    formulario.dispatchEvent(new Event("input"));
  }
}

// elimina la fila de la tabla (solo en pantalla, no hay base de datos)
function iniciarEliminacionFilas() {
  document.querySelectorAll("[data-eliminar-fila]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const fila = boton.closest("tr");

      if (!fila || !confirm("¿Deseas eliminar este registro de la tabla de ejemplo?")) {
        return;
      }

      const cuerpo = fila.parentElement;
      fila.remove();
      refrescarFiltro(cuerpo.id);
    });
  });
}

// muestra el aviso arriba de la tabla de asignaciones
function avisarAsignacion(tipo, texto) {
  const contenedor = document.getElementById("mensajeAsignaciones");

  if (!contenedor) {
    return;
  }

  const aviso = document.createElement("p");
  aviso.className = "aviso aviso-" + tipo;
  aviso.setAttribute("role", "status");
  aviso.textContent = texto;
  contenedor.replaceChildren(aviso);
}

// botón Cambiar: marca la asignación como cambiada
function iniciarCambioFilas() {
  document.querySelectorAll("[data-cambiar-fila]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const fila = boton.closest("tr");
      const etiqueta = fila ? fila.querySelector(".etiqueta") : null;

      if (!fila || !etiqueta || !confirm("¿Deseas cambiar la empresa de esta asignación?")) {
        return;
      }

      etiqueta.className = "etiqueta etiqueta-amarilla";
      etiqueta.textContent = "Cambiada";
      avisarAsignacion("info", "Asignación marcada como cambiada (datos de ejemplo).");
      refrescarFiltro(fila.parentElement.id);
    });
  });
}

// botón Anular: la asignación queda anulada
function iniciarAnulacionFilas() {
  document.querySelectorAll("[data-anular-fila]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const fila = boton.closest("tr");
      const etiqueta = fila ? fila.querySelector(".etiqueta") : null;

      if (!fila || !etiqueta || !confirm("¿Deseas anular esta asignación?")) {
        return;
      }

      etiqueta.className = "etiqueta etiqueta-roja";
      etiqueta.textContent = "Anulada";

      // una asignación anulada ya no admite cambios
      fila.querySelectorAll("button:not([data-eliminar-fila])").forEach(function (accion) {
        accion.disabled = true;
      });
      avisarAsignacion("error", "Asignación anulada. Ya no admite cambios ni nuevos registros de horas.");
      refrescarFiltro(fila.parentElement.id);
    });
  });
}

// botón imprimir de reportes
function iniciarImpresion() {
  document.querySelectorAll("[data-imprimir]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      window.print();
    });
  });
}

// si la url trae ?cedula=... relleno el formulario para editar
function precargarEstudiante() {
  const titulo = document.getElementById("tituloEstudiante");
  const parametros = new URLSearchParams(window.location.search);

  if (!titulo || !parametros.has("cedula")) {
    return;
  }

  ["cedula", "apellidos", "nombres", "carrera", "ciclo", "estado"].forEach(function (id) {
    const campo = document.getElementById(id);
    const valor = parametros.get(id);

    if (campo && valor) {
      campo.value = valor;
    }
  });

  titulo.textContent = "Editar estudiante";
  document.title = "Editar estudiante – Gestión de Prácticas Preprofesionales";
}

// abre una ventana con formulario; si recibe "campos", la abre en modo edición
function abrirVentanaFormulario(id, campos) {
  const ventana = document.getElementById(id);

  if (!ventana) {
    return;
  }

  const formulario = ventana.querySelector("form");
  const titulo = ventana.querySelector("[data-titulo]");

  if (formulario) {
    formulario.reset();
    formulario.dataset.editando = campos ? "si" : "";
  }

  if (titulo) {
    titulo.textContent = campos ? ventana.dataset.tituloEditar : ventana.dataset.tituloNuevo;
  }

  if (campos) {
    Object.keys(campos).forEach(function (idCampo) {
      const campo = document.getElementById(idCampo);

      if (!campo) {
        return;
      }

      if (campo.tagName === "SELECT") {
        // las opciones traen texto extra (ej. la cédula), por eso comparo solo el inicio
        const opcion = Array.from(campo.options).find(function (item) {
          return item.value !== "" && item.text.trim().startsWith(campos[idCampo]);
        });

        campo.selectedIndex = opcion ? opcion.index : 0;
      } else {
        campo.value = campos[idCampo];
      }
    });
  }

  if (!ventana.open) {
    ventana.showModal();
  }
}

// botones para abrir y cerrar las ventanas (dialog)
function iniciarVentanas() {
  document.querySelectorAll("[data-abrir-modal]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      abrirVentanaFormulario(boton.dataset.abrirModal, null);
    });
  });

  document.querySelectorAll("[data-cerrar-modal]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const ventana = boton.closest("dialog");

      if (ventana) {
        ventana.close();
      }
    });
  });

  document.querySelectorAll("dialog.modal").forEach(function (ventana) {
    // clic en el fondo oscuro = cerrar
    ventana.addEventListener("click", function (evento) {
      if (evento.target === ventana) {
        ventana.close();
      }
    });

    // al cerrarla el formulario queda vacío y en modo "nuevo"
    ventana.addEventListener("close", function () {
      const formulario = ventana.querySelector("form.formulario[data-demo]");
      const titulo = ventana.querySelector("[data-titulo]");

      if (formulario) {
        formulario.reset();
        formulario.dataset.editando = "";
      }

      if (titulo && ventana.dataset.tituloNuevo) {
        titulo.textContent = ventana.dataset.tituloNuevo;
      }
    });
  });
}

// ej. mis-horas.html?abrir=formHoras abre esa ventana al cargar
function abrirVentanaDesdeUrl() {
  const id = new URLSearchParams(window.location.search).get("abrir");
  const ventana = id ? document.getElementById(id) : null;

  if (ventana && ventana.matches("dialog.modal")) {
    abrirVentanaFormulario(id, null);
  }
}

// botón Editar de las filas: lee los datos de data-campos (json)
function iniciarEdicionFilas() {
  document.querySelectorAll("[data-editar-fila]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const fila = boton.closest("tr");
      let campos = null;

      try {
        campos = JSON.parse(fila.dataset.campos);
      } catch (error) {
        campos = null;
      }

      abrirVentanaFormulario(boton.dataset.editarFila, campos);
    });
  });
}

// Ver detalle: rellena la ventana con los datos de la fila elegida
function iniciarDetalleEstudiante() {
  const ventana = document.getElementById("detalleEstudiante");

  if (!ventana) {
    return;
  }

  // escribe un texto en el campo data-detalle que corresponda
  function poner(clave, texto) {
    const elemento = ventana.querySelector('[data-detalle="' + clave + '"]');

    if (elemento) {
      elemento.textContent = texto;
    }
  }

  document.querySelectorAll("[data-ver-detalle]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const fila = boton.closest("tr");
      const celdas = fila.cells;
      const datos = fila.dataset;
      const insignia = fila.querySelector(".etiqueta");
      // horas aprobadas del estudiante (el total de la práctica es 240)
      const horas = Number(datos.horas) || 0;

      poner("cedula", celdas[1].textContent.trim());
      poner("nombre", celdas[2].textContent.trim());
      poner("carrera", celdas[3].textContent.trim());
      poner("ciclo", celdas[4].textContent.trim());
      poner("correo", datos.correo || "—");
      poner("telefono", datos.telefono || "—");
      poner("empresa", datos.empresa || "—");
      poner("tutor", datos.tutor || "—");
      poner("periodo", datos.periodo || "2026-2");
      poner("convenio", datos.convenio || "—");
      poner("modalidad", datos.modalidad || "—");
      poner("horario", datos.horario || "—");
      poner("horasTexto", horas + " de 240 horas aprobadas");
      poner("porcentaje", (datos.porcentaje || "0") + " %");

      const estado = ventana.querySelector('[data-detalle="estado"]');

      if (estado && insignia) {
        estado.className = insignia.className;
        estado.textContent = insignia.textContent;
      }

      const progreso = ventana.querySelector('[data-detalle="progreso"]');

      if (progreso) {
        progreso.value = horas;
        progreso.setAttribute(
          "aria-label",
          "Horas aprobadas de " + celdas[2].textContent.trim()
        );
      }

      const enlaceEditar = fila.querySelector('a[href^="estudiante-form.html"]');
      const botonEditar = ventana.querySelector("[data-detalle-editar]");

      if (enlaceEditar && botonEditar) {
        botonEditar.setAttribute("href", enlaceEditar.getAttribute("href"));
      }

      ventana.showModal();
    });
  });
}
