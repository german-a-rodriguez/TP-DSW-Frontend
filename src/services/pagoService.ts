import { peticionApi } from './api';

export interface PagoCuota {
  idPago: number;
  membresia: number | { id: number };
  monto: number;
  metodoPago: string;
  fechaLimitePago: string;
  fechaPago: string | null;
}

export interface RespuestaAbonarCuotas {
  message: string;
  data: {
    membresia: unknown;
    cuotasAbonadas: PagoCuota[];
    cuotasPendientesRestantes: number;
    noAdeudaCuotas: boolean;
  };
}

export async function obtenerPagosPorMembresia(membresiaId: number): Promise<PagoCuota[]> {
  const data = await peticionApi(`/pagos/membresia/${membresiaId}`);
  return Array.isArray(data.data) ? data.data : [];
}

export async function abonarCuotasMembresia(
  membresiaId: number,
  cantidadMeses: number,
  metodoPago = 'Mercado Pago (simulado)',
): Promise<RespuestaAbonarCuotas> {
  return peticionApi(`/pagos/membresia/${membresiaId}/abonar-cuotas`, {
    method: 'POST',
    body: JSON.stringify({ cantidadMeses, metodoPago }),
  });
}