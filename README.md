# Sistema de Gestión de Prácticas Preprofesionales

Sitio web para administrar las prácticas preprofesionales de la universidad: empresas y convenios, estudiantes, asignaciones, horas de práctica y reportes de validación. Tiene dos perfiles de uso, coordinador y estudiante.

Proyecto académico del segundo parcial (Universidad de Guayaquil), hecho solo con HTML5, CSS3 y JavaScript, sin frameworks ni librerías externas.

Para probarlo, abre `index.html` en el navegador. No necesita instalación.

## Estructura del proyecto

```
gestion-practicas-preprofesionales/
├── index.html              Inicio de sesión
├── dashboard.html          Panel de control del coordinador
├── css/
│   └── styles.css          Hoja de estilos
├── js/
│   ├── app.js              Menú, sesión, filtros y ventanas
│   ├── login.js            Validación de acceso
│   ├── empresas.js         Empresas y convenios
│   └── empresas-datos.js   Datos de ejemplo
├── img/                    Logo e ilustración del login
└── pages/                  Páginas internas
    ├── empresas.html
    ├── estudiantes.html
    ├── estudiante-form.html
    ├── asignaciones.html
    ├── registro-horas.html
    ├── reportes.html
    ├── mi-informacion.html
    └── mis-horas.html
```

## Perfil coordinador

Acceso de demostración: usuario `coordinador`, contraseña `coordinador123`.

| Módulo | Qué permite hacer |
|---|---|
| Panel de control | Ver el resumen y entrar a cada módulo |
| Empresas y convenios | Registrar, editar y eliminar empresas y convenios; ver si están vigentes o vencidos |
| Estudiantes | Buscar, filtrar, ver el detalle, registrar y editar |
| Asignaciones | Asignar un estudiante a una empresa; cambiar o anular la asignación |
| Registro de horas | Registrar horas y ver el avance de cada estudiante |
| Reportes | Aprobar o rechazar reportes e imprimirlos |

## Perfil estudiante

Acceso de demostración: usuario `estudiante`, contraseña `estudiante123`.

| Módulo | Qué permite hacer |
|---|---|
| Mi información | Ver sus datos, su práctica y su avance de horas |
| Mis horas | Registrar horas y editar o eliminar los registros pendientes |

## Operaciones CRUD por módulo

| Módulo | Crear | Leer | Actualizar | Eliminar | Datos |
|---|:-:|:-:|:-:|:-:|---|
| Empresas y convenios | Sí | Sí | Sí | Sí | Se guardan en el navegador |
| Estudiantes | Sí | Sí | Sí | Sí | Ejemplo |
| Asignaciones | Sí | Sí | Sí | Sí | Ejemplo |
| Registro de horas | Sí | Sí | Sí | Sí | Ejemplo |
| Reportes | – | Sí | Aprobar o rechazar | – | Ejemplo |
| Mis horas (estudiante) | Sí | Sí | Solo pendientes | Solo pendientes | Ejemplo |

Los módulos con datos de «Ejemplo» simulan el guardado: al recargar la página vuelven a su estado inicial.

## Limitaciones

- No hay base de datos ni servidor: solo Empresas y convenios conservan datos al recargar.
- El inicio de sesión es de demostración y no es seguro.
- Las cifras del panel de control son fijas y no se calculan a partir de los datos.
- El menú lateral está repetido en cada página.
