import type { Membresia } from '../models/Membresia';
import { peticionApi } from './api';
import { obtenerPagosPorMembresia } from './pagoService';

export async function obtenerMembresias(): Promise<Membresia[]> {
  const data = await peticionApi('/membresias');
  return data.data;
}

export async function crearMembresia(datos: { clienteId: number; planId: number }) {
  return peticionApi('/membresias', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export async function modificarMembresia(
  id: number,
  datos: {
    fechaInicio?: string;
    fechaFin?: string;
    estadoMembresia?: 'pendiente' | 'activa' | 'vencida' | 'cancelada';
  }
) {
  return peticionApi(`/membresias/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

export async function eliminarMembresia(id: number) {
  return peticionApi(`/membresias/${id}`, {
    method: 'DELETE',
  });
}

// Confirma la cuota pendiente con vencimiento más próximo y activa la membresía.
export async function confirmarPagoMembresia(membresiaId: number) {
  const pagos = await obtenerPagosPorMembresia(membresiaId);
  const cuotaPendiente = pagos
    .filter((pago) => pago.fechaPago === null)
    .sort((a, b) => {
      const porVencimiento = a.fechaLimitePago
        .slice(0, 10)
        .localeCompare(b.fechaLimitePago.slice(0, 10));
      return porVencimiento || a.idPago - b.idPago;
    })[0];

  if (!cuotaPendiente) {
    throw new Error('La membresía no tiene cuotas pendientes para confirmar.');
  }

  return peticionApi(`/pagos/${membresiaId}/${cuotaPendiente.idPago}/confirmar`, {
    method: 'PATCH',
    body: JSON.stringify({ metodoPago: 'Efectivo' }),
  });
}
