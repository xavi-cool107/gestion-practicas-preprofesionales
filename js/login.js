// login de demostración: no hay servidor, las cuentas están aquí mismo
(function () {
  // usuarios de prueba, uno por rol (y a qué página entra cada uno)
  const CUENTAS = {
    coordinador: {
      usuario: "coordinador",
      clave: "coordinador123",
      nombre: "Coordinación de Prácticas",
      destino: "dashboard.html"
    },
    estudiante: {
      usuario: "estudiante",
      clave: "estudiante123",
      nombre: "Carlos Andrés Mendoza",
      destino: "pages/mi-informacion.html"
    }
  };

  const formulario = document.querySelector(".formulario-login");

  // si la página no tiene formulario de login, no hago nada
  if (!formulario) {
    return;
  }

  const campoUsuario = document.getElementById("usuario");
  const campoClave = document.getElementById("clave");
  const mensaje = document.getElementById("errorLogin");

  // al enviar reviso el usuario y la clave del rol elegido
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    // rol elegido en los botones (coordinador por defecto)
    const seleccion = formulario.querySelector('input[name="rol"]:checked');
    const rol = seleccion ? seleccion.value : "coordinador";
    const cuenta = CUENTAS[rol];
    const usuario = campoUsuario.value.trim().toLowerCase();
    const clave = campoClave.value;

    // campos vacíos
    if (!usuario || !clave) {
      mostrarError("Completa el usuario y la contraseña.");
      return;
    }

    // usuario o clave incorrectos
    if (usuario !== cuenta.usuario || clave !== cuenta.clave) {
      mostrarError(
        "Usuario o contraseña incorrectos para el perfil de " +
        (rol === "estudiante" ? "estudiante." : "coordinador.")
      );
      campoClave.value = "";
      campoClave.focus();
      return;
    }

    // guardo el rol en la sesión y entro a su página (app.js lo revisa en cada página)
    sessionStorage.setItem("rol", rol);
    sessionStorage.setItem("nombre", cuenta.nombre);
    window.location.href = cuenta.destino;
  });

  // el error desaparece apenas el usuario vuelve a escribir
  formulario.addEventListener("input", ocultarError);
  formulario.addEventListener("change", ocultarError);

  function mostrarError(texto) {
    mensaje.textContent = texto;
    mensaje.classList.add("visible");
  }

  function ocultarError() {
    mensaje.textContent = "";
    mensaje.classList.remove("visible");
  }
})();
