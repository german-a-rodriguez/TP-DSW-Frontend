# Arquitectura del Frontend – Nexus Gym

## 1. Introducción

El Frontend es la interfaz que ve y utiliza la persona en el navegador. React permite organizar la UI en componentes, manejar estado y actualizar vistas según los datos. TypeScript agrega tipos al código. Vite sirve la aplicación durante el desarrollo y genera el bundle de producción.

## 2. Stack

| Tecnología | Función |
|---|---|
| React 19 | UI por componentes y estado. |
| TypeScript | Tipado y chequeos estáticos. |
| Vite 8 | Servidor dev y build. |
| CSS | Estilos propios, hojas compartidas y estilos de páginas/componentes. |
| Fetch | Solicitudes HTTP al Backend. |
| Vitest + Testing Library + jsdom | Tests unitarios de UI en entorno DOM simulado. |
| Playwright | Automatización de flujos E2E en Chromium/browser. |

## 3. Estructura de carpetas

```text
src/
├── App.tsx                  # estado de sesión y navegación/vistas
├── main.tsx                 # punto de entrada React
├── components/               # componentes reutilizables (ListadoCrud, ErrorBoundary)
├── estilos/                  # estilos compartidos
├── models/                   # interfaces de datos de dominio
├── paneles/                  # paneles por rol y dashboard cliente
├── secciones/                 # funcionalidades CRUD/listados/formularios por módulo
├── services/                  # comunicación API y servicios de recursos
├── utils/                     # helpers de sesión/JWT
└── vistas-publicas/            # inicio, login y registro
```

## 4. Navegación y estado de sesión

`App.tsx` determina vistas públicas a partir de la ruta (`/`, `/login`, `/registro`), mantiene estado de sesión, escucha `popstate` para navegación atrás/adelante y evento `sesion-expirada`. Al inicializar, lee el token de `localStorage`, lo decodifica con `parseJwt` y comprueba expiración. Si el token no es válido o expiró, limpia token y rol.

Si hay sesión, el rol dirige al panel: admin → `AdminPage`, entrenador → `EntrenadorPage`, cliente → `ClientePage`. El logout elimina token y rol de `localStorage`, limpia estado y vuelve a la vista pública.

```mermaid
flowchart TD
  Start[App inicia] --> Sesion{Token guardado?}
  Sesion -->|No| Public[Vista pública]
  Sesion -->|Sí| Parse[parseJwt y revisar exp]
  Parse -->|Inválido o vencido| Clear[Limpiar localStorage] --> Public
  Parse -->|Válido| Rol{Rol}
  Rol -->|admin| Admin[AdminPage]
  Rol -->|entrenador| Coach[EntrenadorPage]
  Rol -->|cliente| Client[ClientePage]
```

## 5. Vistas públicas

- `InicioPage`: portada del gimnasio y navegación hacia login o registro.
- `LoginPage`: formulario de correo y contraseña; recibe aviso de sesión expirada.
- `RegistroPage`: formulario de autorregistro de cliente; luego del éxito muestra mensaje y vuelve a login.

## 6. Paneles por rol

### Administrador

Secciones: Usuarios, Planes, Disciplinas, Membresías, Clases, Solicitudes de rutina y Rutinas. En solicitudes puede seleccionar una solicitud y navegar al área de rutinas.

### Entrenador

Secciones: Solicitudes de rutina, Rutinas, Categorías, Ejercicios y gestión de Clases.

### Cliente

Secciones: Dashboard, Solicitar rutina, Mis rutinas, Membresías y Clases. El dashboard ofrece accesos a secciones.

## 7. Componentes y CRUD

`ListadoCrud` es componente reutilizable para listados/operaciones CRUD que reciben configuración/datos de las secciones. `ErrorBoundary` captura errores de renderizado en el árbol de React y presenta una interfaz de fallback para evitar que un error de UI derribe toda la vista.

Las secciones se organizan por recursos: categorías, clases, disciplinas, ejercicios, membresías, planes, rutinas, solicitudes y usuarios. Los componentes de sección utilizan servicios para consultar y operar en la API.

## 8. Modelos

`src/models/` contiene interfaces TypeScript que describen datos que consume/muestra la UI: Usuario, Disciplina, Plan, Membresía, Clase, Inscripción, Solicitud, Rutina, Categoría, Ejercicio y EjercicioRutina. El ZIP no contiene un modelo frontend de Pago separado. Los modelos son tipos de desarrollo y no crean tablas por sí mismos.

## 9. Servicios API

`src/services/api.ts` contiene `peticionApi`, una función central para ejecutar fetch: construye headers, adjunta Bearer token desde localStorage, gestiona problemas de conexión, parseo JSON, errores HTTP, reporte de errores frontend y sesión vencida (401). Los servicios específicos (usuarioService, planService, etc.) encapsulan endpoints y métodos HTTP.

La URL API está actualmente escrita como `http://localhost:3000/api` en `api.ts`. Para producción/deploy será necesario configurar una URL pública o cambiar esa constante antes de publicar; el ZIP no muestra un sistema de variables de entorno de frontend para esta base URL.

```mermaid
flowchart LR
  UI[Panel / Sección React] --> S[Service del recurso]
  S --> API[peticionApi]
  API -->|Fetch HTTP + headers + Bearer| BE[Backend API REST]
  BE -->|JSON response| API
  API --> S --> UI
```

## 10. Sesión y token

`src/utils/auth.ts` incluye funciones para decodificar el payload JWT (`parseJwt`), obtener el usuario actual desde el token (`obtenerUsuarioLogueado`), construir headers con token (`obtenerHeaders`) y combinar mensajes de error (`obtenerMensajeError`). La decodificación local se utiliza para la UI; la verificación de autenticidad y permisos corresponde al Backend.

## 11. Estilos

El estilo se organiza en CSS global (`index.css`), estilos compartidos y hojas específicas para componentes, paneles y vistas públicas. El Frontend usa CSS propio, sin framework de estilos identificado en las dependencias.

## 12. Scripts

- `npm run dev`: desarrollo con Vite.
- `npm run build`: TypeScript build y bundle Vite.
- `npm run preview`: servir localmente la build.
- `npm run lint`: ESLint.
- `npm run test`: Vitest para src (excluye E2E).
- `npm run test:e2e:login`, `test:e2e:crear`, `test:e2e:eliminar`: pruebas Playwright definidas.
