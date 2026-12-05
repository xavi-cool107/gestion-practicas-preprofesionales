// datos de ejemplo: se guardan en localStorage la primera vez que se abre el sistema
(function () {
  function leerArreglo(clave) {
    try {
      const valor = JSON.parse(localStorage.getItem(clave));
      return Array.isArray(valor) ? valor : [];
    } catch (error) {
      return [];
    }
  }

  // versión de los datos de ejemplo: al cambiarla se vuelven a sembrar
  // las empresas y convenios para que la demostración quede alineada
  const VERSION_DATOS = "3";
  const versionGuardada = localStorage.getItem("datosVersion");

  // solo se siembra si nunca se sembró o si cambió la versión; así, borrar
  // todas las empresas desde la interfaz no vuelve a cargar los ejemplos
  if (versionGuardada === VERSION_DATOS) {
    return;
  }

  // periodo académico fijo de la demostración: 2026-2
  const anio = 2026;

  // arma una fecha en formato aaaa-mm-dd
  function fecha(anioDestino, mes, dia) {
    return anioDestino + "-" + String(mes).padStart(2, "0") + "-" + String(dia).padStart(2, "0");
  }

  // arreglo con las 6 empresas de ejemplo
  const empresas = [
    {
      id: 1,
      ruc: "1790010937001",
      razonSocial: "Banco Pichincha C.A.",
      nombreComercial: "Banco Pichincha",
      actividad: "Servicios financieros y bancarios",
      tipoEmpresa: "Privada",
      ciudad: "Quito",
      direccion: "Av. Amazonas N34-120 y Av. Naciones Unidas",
      telefono: "023955000",
      correo: "practicas@pichincha.com",
      representante: "José Antonio Villalobos",
      contacto: "María Fernanda Cevallos",
      telefonoContacto: "0998765432",
      estado: "Activo",
      observaciones: "Convenio para prácticas de administración y sistemas."
    },
    {
      id: 2,
      ruc: "1790012345001",
      razonSocial: "Corporación Favorita C.A.",
      nombreComercial: "Supermaxi",
      actividad: "Comercio minorista y supermercados",
      tipoEmpresa: "Privada",
      ciudad: "Quito",
      direccion: "Av. General Enríquez y Av. Maldonado",
      telefono: "022990000",
      correo: "practicas@corporacionfavorita.com",
      representante: "Guillermo Wright",
      contacto: "Andrea Salazar",
      telefonoContacto: "0987654321",
      estado: "Activo",
      observaciones: "Convenio marco para prácticas en tiendas y logística."
    },
    {
      id: 3,
      ruc: "0990010121001",
      razonSocial: "Cervecería Nacional CN S.A.",
      nombreComercial: "Cervecería Nacional",
      actividad: "Elaboración y comercialización de bebidas",
      tipoEmpresa: "Privada",
      ciudad: "Guayaquil",
      direccion: "Km 11.5 vía Daule",
      telefono: "042123456",
      correo: "practicas@cervecerianacional.com",
      representante: "Santiago Mena",
      contacto: "Paola Andrade",
      telefonoContacto: "0976543210",
      estado: "Activo",
      observaciones: "Prácticas en producción, ventas y marketing."
    },
    {
      id: 4,
      ruc: "1792345678001",
      razonSocial: "Tecnología Digital S.A.",
      nombreComercial: "Tecnología Digital",
      actividad: "Desarrollo de software y servicios informáticos",
      tipoEmpresa: "Privada",
      ciudad: "Quito",
      direccion: "Av. Eloy Alfaro N30-350 y Av. Amazonas",
      telefono: "022345678",
      correo: "practicas@tecnologiadigital.com.ec",
      representante: "Andrés Molina",
      contacto: "Lucía Herrera",
      telefonoContacto: "0984567123",
      estado: "Activo",
      observaciones: "Convenio para prácticas de desarrollo de software y soporte técnico."
    },
    {
      id: 5,
      ruc: "0992345678001",
      razonSocial: "Industrias del Pacífico S.A.",
      nombreComercial: "Industrias del Pacífico",
      actividad: "Manufactura y procesamiento de alimentos",
      tipoEmpresa: "Privada",
      ciudad: "Guayaquil",
      direccion: "Km 14.5 vía a la Costa",
      telefono: "042567890",
      correo: "practicas@industriasdelpacifico.com",
      representante: "Fernando Villacís",
      contacto: "Diana Reyes",
      telefonoContacto: "0978123456",
      estado: "Activo",
      observaciones: "Convenio para prácticas de producción y control de calidad."
    },
    {
      id: 6,
      ruc: "0990012345002",
      razonSocial: "Clínica Kennedy S.A.",
      nombreComercial: "Clínica Kennedy",
      actividad: "Servicios de salud",
      tipoEmpresa: "Privada",
      ciudad: "Guayaquil",
      direccion: "Av. Sergio Choque y Av. Kennedy",
      telefono: "042288000",
      correo: "practicas@clinicakennedy.com",
      representante: "Carlos Kennedy",
      contacto: "Verónica Paredes",
      telefonoContacto: "0943210987",
      estado: "Activo",
      observaciones: "Convenio para prácticas de enfermería y administración hospitalaria."
    }
  ];

  // un convenio por empresa (empresaId apunta al id de la empresa)
  const convenios = [
    {
      empresaId: 1,
      numero: "CON-" + anio + "-001",
      fechaInicio: fecha(anio, 3, 1),
      fechaFin: fecha(anio + 1, 3, 31),
      condiciones: "Jornada de 8 horas, tutor empresarial asignado y evaluación mensual.",
      observaciones: "Convenio vigente para el periodo académico actual."
    },
    {
      empresaId: 2,
      numero: "CON-" + anio + "-002",
      fechaInicio: fecha(anio, 1, 1),
      fechaFin: fecha(anio + 1, 12, 31),
      condiciones: "Prácticas en tienda con rotación por áreas de atención al cliente.",
      observaciones: "Convenio vigente; se renueva al cierre del año."
    },
    {
      empresaId: 3,
      numero: "CON-" + anio + "-003",
      fechaInicio: fecha(anio, 4, 1),
      fechaFin: fecha(anio + 1, 6, 30),
      condiciones: "Prácticas en planta y áreas comerciales con supervisión directa.",
      observaciones: "Convenio vigente."
    },
    {
      empresaId: 6,
      numero: "CON-" + anio + "-004",
      fechaInicio: fecha(anio, 4, 1),
      fechaFin: fecha(anio + 1, 3, 31),
      condiciones: "Prácticas de enfermería y administración hospitalaria.",
      observaciones: "Convenio vigente."
    },
    {
      empresaId: 4,
      numero: "CON-" + anio + "-005",
      fechaInicio: fecha(anio, 4, 1),
      fechaFin: fecha(anio + 1, 9, 30),
      condiciones: "Prácticas de desarrollo de software, soporte técnico y pruebas.",
      observaciones: "Convenio vigente."
    },
    {
      empresaId: 5,
      numero: "CON-" + anio + "-006",
      fechaInicio: fecha(anio - 2, 1, 15),
      fechaFin: fecha(anio - 1, 12, 31),
      condiciones: "Prácticas en producción, control de calidad y logística.",
      observaciones: "Convenio vencido; requiere renovación."
    }
  ];

  // guardo todo en el navegador y marco la versión
  localStorage.setItem("empresas", JSON.stringify(empresas));
  localStorage.setItem("convenios", JSON.stringify(convenios));
  localStorage.setItem("datosVersion", VERSION_DATOS);
})();
