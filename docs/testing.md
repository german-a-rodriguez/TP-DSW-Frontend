# Testing del Frontend – Nexus Gym

## 1. Introducción

Las pruebas automatizadas permiten comprobar comportamientos seleccionados de la UI y flujos reales del navegador. En este repositorio hay un test unitario de LoginPage y tres tests E2E de Playwright. La cobertura no equivale a probar todas las páginas o todos los casos de negocio.

## 2. Herramientas

- Vitest: ejecuta pruebas unitarias.
- React Testing Library: renderiza componentes y permite interactuar como usuario.
- jest-dom matchers: assertions de elementos DOM.
- jsdom: simula DOM para test unitario, sin navegador completo.
- Playwright: automatiza interacciones en un navegador para E2E.

## 3. Test unitario

Archivo `src/tests/LoginPage.test.tsx`. Comprueba renderizado del título, campos de email y contraseña y botón Ingresar; muestra aviso recibido por prop; permite escribir y activar navegación a registro.

Comando:

```bash
npm run test
```

## 4. Tests End-to-End

Los tests se ubican en `e2e/`. Playwright configura baseURL `http://localhost:5173`, headless y webServer para ejecutar/reutilizar Vite.

| Archivo                                 | Flujo que comprueba                                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/acceso-navegacion.spec.ts`         | Portada, navegación a Login, ingreso de datos de formulario y navegación a Registro. No autentica realmente contra el Backend.                    |
| `e2e/admin-crear-entrenador.spec.ts`    | Login admin, verifica JWT guardado y panel, crea entrenador, confirma mensaje/fila, logout. Interactúa con Backend y DB.                          |
| `e2e/admin-eliminar-entrenador.spec.ts` | Login admin, elimina entrenador de prueba `js@email.com`, confirma baja y logout. Depende de que el test de creación haya generado el entrenador. |

## 5. Comandos de ejecución

Instalar dependencias:

```bash
npm install
```

Instalar navegador Playwright (primera vez):

```bash
npx playwright install chromium
```

Tests unitarios:

```bash
npm run test
```

E2E por separado:

```bash
npm run test:e2e:login
npm run test:e2e:crear
npm run test:e2e:eliminar
```

El flujo crear y eliminar debe ejecutarse en ese orden, porque la prueba de eliminación depende del entrenador creado por la prueba anterior. Los tests E2E de creación/eliminación modifican la base conectada a Backend: realizarlos en un entorno de prueba con datos controlados.
Otros comandos:

```bash
npm run build
npm run lint
npm run preview
```

## 6. Evidencias
        ##TEST UNITARIO
![Test unitario](./evidencias/frontend-unit-tests.png)

        ##TEST LOGIN
![E2E login](./evidencias/e2e-login.png)

        ##TEST CREAR ENTRENADOR
![E2E creación](./evidencias/e2e-crear.png)

        ##TEST ELIMINAR ENTRENADOR
![E2E eliminación](./evidencias/e2e-eliminar.png)
