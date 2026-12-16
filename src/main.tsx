import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  registrarErrorFrontend,
  enviarErrorAlDescargar,
} from './services/errorService.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import './estilos/compartidos.css';
import './vistas-publicas/vistas-publicas.css';
import './paneles/paneles.css';
import './components/ListadoCrud.css';
import './paneles/DashboardCliente.css';
import App from './App.tsx';

const ORIGENES_EXTENSION_O_RUIDO = [
  'chrome-extension://',
  'moz-extension://',
  'safari-extension://',
  'extension://',
  'webkit-masked-url://',
];

let paginaDescargandose = false;

function esErrorDeExtensionODesconocido(
  filename?: string,
  stackTrace?: string,
  mensaje?: string,
): boolean {
  const textoARevisar = `${filename ?? ''} ${stackTrace ?? ''} ${mensaje ?? ''}`.toLowerCase();

  if (ORIGENES_EXTENSION_O_RUIDO.some((prefijo) => textoARevisar.includes(prefijo))) {
    return true;
  }

  // En muchos navegadores, errores de scripts externos/extensiones llegan sin filename ni stack útil
  if (!filename && !stackTrace) {
    return true;
  }

  return false;
}

window.addEventListener('pagehide', () => {
  paginaDescargandose = true;
});

document.addEventListener('visibilitychange', () => {
  paginaDescargandose = document.visibilityState === 'hidden';
});

window.addEventListener('error', (event) => {
  const mensaje =
    event.error instanceof Error
      ? event.error.message
      : event.message || 'Error no capturado';
  const stackTrace =
    event.error instanceof Error ? event.error.stack : undefined;
  const tipoError =
    event.error instanceof Error ? event.error.name : 'WindowError';

  if (esErrorDeExtensionODesconocido(event.filename, stackTrace, mensaje)) {
    return;
  }

  const payload = { mensaje, stackTrace, tipoError };

  if (paginaDescargandose) {
    enviarErrorAlDescargar(payload);
  } else {
    void registrarErrorFrontend(payload);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  const razon = event.reason;
  const mensaje =
    razon instanceof Error
      ? razon.message
      : String(razon || 'Promesa rechazada sin manejar');
  const stackTrace = razon instanceof Error ? razon.stack : undefined;
  const tipoError =
    razon instanceof Error ? razon.name : 'UnhandledRejection';

  if (esErrorDeExtensionODesconocido(undefined, stackTrace, mensaje)) {
    return;
  }

  const payload = { mensaje, stackTrace, tipoError };

  if (paginaDescargandose) {
    enviarErrorAlDescargar(payload);
  } else {
    void registrarErrorFrontend(payload);
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);