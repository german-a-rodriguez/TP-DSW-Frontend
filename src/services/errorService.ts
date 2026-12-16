import { obtenerHeaders } from '../utils/auth';
import { API_BASE_URL } from '../config';

const ERRORES_URL = `${API_BASE_URL}/errores`;
const VENTANA_DEDUPLICACION_MS = 5000;
const MAX_ERRORES_LOCALES = 50;
const CLAVE_STORAGE_ERRORES = 'pendientes_error_log_v1';

export interface PayloadErrorFrontend {
  mensaje: string;
  stackTrace?: string;
  tipoError?: string;
  esDescargaPagina?: boolean;
}

export interface RegistroErrorLocal extends PayloadErrorFrontend {
  timestamp: number;
  motivoFallo: string;
}

const ultimosErroresEnviados = new Map<string, number>();
const bufferErroresLocales: RegistroErrorLocal[] = [];

function normalizarCuerpoError(payload: PayloadErrorFrontend) {
  const mensajeLimpio = payload.mensaje.trim().slice(0, 2000);
  return {
    mensaje: mensajeLimpio,
    stackTrace: payload.stackTrace?.slice(0, 8000),
    tipoError: (payload.tipoError?.trim() || 'FrontendError').slice(0, 100),
  };
}

function esDuplicadoReciente(clave: string, ahora: number): boolean {
  const ultimoTimestamp = ultimosErroresEnviados.get(clave);
  if (ultimoTimestamp !== undefined && ahora - ultimoTimestamp < VENTANA_DEDUPLICACION_MS) {
    return true;
  }

  ultimosErroresEnviados.set(clave, ahora);

  // Limpieza simple de entradas viejas para evitar crecimiento indefinido
  if (ultimosErroresEnviados.size > 200) {
    for (const [k, ts] of ultimosErroresEnviados.entries()) {
      if (ahora - ts >= VENTANA_DEDUPLICACION_MS) {
        ultimosErroresEnviados.delete(k);
      }
    }
  }

  return false;
}

export function guardarErrorLocalmente(
  payload: PayloadErrorFrontend,
  motivoFallo: string,
): void {
  const registro: RegistroErrorLocal = {
    ...normalizarCuerpoError(payload),
    timestamp: Date.now(),
    motivoFallo,
  };

  bufferErroresLocales.push(registro);
  if (bufferErroresLocales.length > MAX_ERRORES_LOCALES) {
    bufferErroresLocales.shift();
  }

  try {
    sessionStorage.setItem(
      CLAVE_STORAGE_ERRORES,
      JSON.stringify(bufferErroresLocales),
    );
  } catch {
    // Ignorar si sessionStorage no está disponible o lleno
  }
}

export function obtenerErroresLocalesPendientes(): RegistroErrorLocal[] {
  return [...bufferErroresLocales];
}

export async function registrarErrorFrontend(
  payload: PayloadErrorFrontend,
): Promise<void> {
  const mensajeLimpio = payload.mensaje?.trim();
  if (!mensajeLimpio) return;

  const cuerpo = normalizarCuerpoError(payload);
  const ahora = Date.now();
  const claveDeduplicacion = `${cuerpo.tipoError}::${cuerpo.mensaje}`;

  if (esDuplicadoReciente(claveDeduplicacion, ahora)) {
    return;
  }

  try {
    const response = await fetch(ERRORES_URL, {
      method: 'POST',
      headers: obtenerHeaders(),
      body: JSON.stringify(cuerpo),
      keepalive: Boolean(payload.esDescargaPagina),
    });

    if (!response.ok) {
      guardarErrorLocalmente(cuerpo, `HTTP_${response.status}`);
    }
  } catch {
    // No relanzar para evitar bucles si el backend está caído o falla la red
    guardarErrorLocalmente(cuerpo, 'FETCH_FAILED');
  }
}

export function enviarErrorAlDescargar(payload: PayloadErrorFrontend): void {
  const mensajeLimpio = payload.mensaje?.trim();
  if (!mensajeLimpio) return;

  const cuerpo = normalizarCuerpoError(payload);
  const ahora = Date.now();
  const claveDeduplicacion = `${cuerpo.tipoError}::${cuerpo.mensaje}`;

  if (esDuplicadoReciente(claveDeduplicacion, ahora)) {
    return;
  }

  // sendBeacon no permite headers personalizados como Authorization; si hace falta auth o falla,
  // cae a fetch con keepalive: true sin relanzar.
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const headers = obtenerHeaders();
      const tieneAuthorization = Boolean(
        headers && ('Authorization' in headers || 'authorization' in headers),
      );

      if (!tieneAuthorization) {
        const blob = new Blob([JSON.stringify(cuerpo)], {
          type: 'application/json',
        });
        const enviado = navigator.sendBeacon(ERRORES_URL, blob);
        if (enviado) return;
      }
    }
  } catch {
    // Continuar al fallback con fetch keepalive
  }

  void registrarErrorFrontend({ ...cuerpo, esDescargaPagina: true });
}