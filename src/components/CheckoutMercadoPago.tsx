import { useState } from 'react';
import type { Membresia } from '../models/Membresia';
import { abonarCuotasMembresia } from '../services/pagoService';

interface CheckoutMercadoPagoProps {
  membresia: Membresia;
  nombrePlan: string;
  cuotasPendientesCount: number;
  montoCuota: number;
  onCerrar: () => void;
  onPagoExitoso: (mensaje: string) => Promise<void> | void;
  onError: (mensaje: string) => void;
}

export function CheckoutMercadoPago({
  membresia,
  nombrePlan,
  cuotasPendientesCount,
  montoCuota,
  onCerrar,
  onPagoExitoso,
  onError,
}: CheckoutMercadoPagoProps) {
  const [cantidadMeses, setCantidadMeses] = useState<number>(1);
  const [medioPago, setMedioPago] = useState<string>('Mercado Pago - Dinero en cuenta');
  const [procesando, setProcesando] = useState(false);

  const totalAPagar = montoCuota * cantidadMeses;

  const handleConfirmar = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (procesando) return;

    setProcesando(true);
    onError('');

    try {
      const resp = await abonarCuotasMembresia(
        membresia.id,
        cantidadMeses,
        `Mercado Pago (${medioPago})`,
      );
      await onPagoExitoso(resp.message || 'Pago confirmado correctamente.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo procesar el pago.');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <form
      onSubmit={handleConfirmar}
      className="tarjeta"
      style={{ borderTop: '5px solid #009ee3', marginTop: '16px' }}
    >
      <div className="campos-formulario">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, color: '#009ee3' }}>Mercado Pago · Simulador de pago</h3>
          <button
            type="button"
            className="btn btn-gris"
            onClick={onCerrar}
            disabled={procesando}
          >
            Volver
          </button>
        </div>

        <p style={{ margin: '6px 0 12px' }}>
          Plan: <strong>{nombrePlan}</strong> — Cuotas pendientes:{' '}
          <strong>{cuotasPendientesCount}</strong>
        </p>

        <div className="campo-form">
          <label>Meses a abonar:</label>
          <select
            value={cantidadMeses}
            onChange={(e) => setCantidadMeses(Number(e.target.value))}
            disabled={procesando}
          >
            {Array.from({ length: cuotasPendientesCount }, (_, idx) => {
              const cant = idx + 1;
              return (
                <option key={cant} value={cant}>
                  {cant} {cant === 1 ? 'mes' : 'meses'} (${montoCuota * cant})
                </option>
              );
            })}
          </select>
        </div>

        <div className="campo-form">
          <label>Medio de pago:</label>
          <select
            value={medioPago}
            onChange={(e) => setMedioPago(e.target.value)}
            disabled={procesando}
          >
            <option value="Mercado Pago - Dinero en cuenta">Dinero en cuenta</option>
            <option value="Mercado Pago - Tarjeta de débito">Tarjeta de débito</option>
            <option value="Mercado Pago - Tarjeta de crédito">Tarjeta de crédito</option>
          </select>
        </div>

        <p style={{ fontWeight: 600 }}>Total a pagar: ${totalAPagar}</p>

        <div className="acciones-celda">
          <button
            type="submit"
            className="btn btn-lima"
            disabled={procesando}
            style={{ backgroundColor: '#009ee3', color: '#fff' }}
          >
            {procesando ? 'Procesando…' : `Confirmar pago ($${totalAPagar})`}
          </button>
        </div>
      </div>
    </form>
  );
}