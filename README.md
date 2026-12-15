# TP-DSW-Frontend (React + TypeScript + Vite)

## Guía de Inicio Rápido

### 1. Requisitos

- Git para clonar el repositorio.
- Node.js 24.14.0 y npm.
- Tener el backend en ejecución en `http://localhost:3000`. Antes de continuar, completá las instrucciones del [README del backend](https://github.com/SantiagoPacenza/TP-DSW-Backend#readme).

'Dejá el backend ejecutándose en su terminal y abrí una segunda terminal para los comandos de esta guía.'

### 2. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/german-a-rodriguez/TP-DSW-Frontend.git
cd TP-DSW-Frontend
npm install
```

### 3. Iniciar el servidor

#### Configurar la dirección del backend

El frontend obtiene la dirección del backend desde `VITE_API_URL`.

Para desarrollo local, creá `.env.local` en la carpeta principal del proyecto:

```env
VITE_API_URL=http://localhost:3000/api
```

En producción, configurá `VITE_API_URL` en la plataforma de despliegue
con la dirección pública del backend antes de compilar.

Desde la carpeta `TP-DSW-Frontend`, iniciá el servidor:

```bash
npm run dev
```

- Vite mostrará en la terminal una dirección junto a `Local:`. Abrí http://localhost:5173 en tu navegador o la dirección que indique la terminal si ese puerto está ocupado.
- Mantené abiertas ambas terminales mientras uses la aplicación.
- Para detener cada servidor, presioná `Ctrl+C` en su terminal.

### 4. Ejecución de tests

- `npm run test`: ejecuta test unitario que prueba el renderizado del componente LoginPage en memoria usando Vitest y jsdom (librería que sirve para no tener que abrir un navegador real ni llamar al backend). Comprueba que muestre los campos del formulario, que refleje mensajes de aviso recibidos por props y que responda al escribir en campos y hacer click en el botón `Registrarse`.
- `npm run test:e2e:login`: ejecuta test E2E con Playwright que abre la aplicación real en el navegador, escribe en los campos del formulario de login y verifica la navegación hacia el formulario de registro para clientes.
- `npm run test:e2e:crear`: ejecuta test E2E con Playwright que crea un usuario con rol entrenador en la base de datos.
- `npm run test:e2e:eliminar`: ejecuta test E2E con Playwright que elimina de la base de datos el usuario con rol entrenador creado en el test anterior.

- Observación 1: si no se tiene instalado Vitest y jsdom previamente ejecutar `npm install` en la terminal antes de ejecutar los test.
- Observación 2: hacer `npx playwright install` para instalar navegadores de Playwright si no se tiene los mismos preinstalados. Si solo se quiere instalar por ejemplo el navegador chromium para ahorrar espacio se recomienda el comando: `npx playwright install chromium`.
- Observación 3: los tests "test:e2e:crear" y "test:e2e:eliminar" utilizan variables de entorno para el login que deben cargarse previamente por terminal (usamos VSC). Dichas variables son `$env:E2E_ADMIN_EMAIL="valor-correo"` y `$env:E2E_ADMIN_PASS="valor-contrasenia"`. Luego de cargadas se pueden corroborar con `echo $env:E2E_ADMIN_EMAIL` y `echo $env:E2E_ADMIN_PASS`. A continuación ya se pueden ejecutar los tests.

### 5. Otros scripts disponibles

- `npm run build`: comprueba los tipos y genera los archivos compilados en `dist`.
- `npm run preview`: permite visualizar localmente la compilación. Primero ejecutá `npm run build` y luego abrí la dirección que muestre la terminal. El backend debe seguir en ejecución.
- `npm run lint`: ejecuta las comprobaciones de estilo y calidad del código.
