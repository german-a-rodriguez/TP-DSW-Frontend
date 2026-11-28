import { useEffect, useState } from 'react';
import type { Membresia } from '../../models/Membresia';
import type { Plan } from '../../models/Plan';
import { obtenerMembresias, crearMembresia, modificarMembresia } from '../../services/membresiaService';
import { obtenerPagosPorMembresia, type PagoCuota } from '../../services/pagoService';
import { obtenerPlanes } from '../../services/planService';
import { obtenerUsuarioLogueado } from '../../utils/auth';
import { CheckoutMercadoPago } from '../../components/CheckoutMercadoPago';

export function MembresiasPage() {
  const [membresias, setMembresias] = useState<Membresia[]>([]);
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [cuotasPorMembresia, setCuotasPorMembresia] = useState<Record<number, PagoCuota[]>>({});
  const [planId, setPlanId] = useState('');
  const [membresiaCheckout, setMembresiaCheckout] = useState<Membresia | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = async () => {
    setErrorCarga('');
    try {
      const [listaMembresias, listaPlanes] = await Promise.all([
        obtenerMembresias(),
        obtenerPlanes(),
      ]);
      setMembresias(listaMembresias);
      setPlanes(listaPlanes);

      const mapaCuotas: Record<number, PagoCuota[]> = {};
      await Promise.all(
        listaMembresias.map(async (m) => {
          const idMembresia = Number(m.id);
          try {
            mapaCuotas[idMembresia] = await obtenerPagosPorMembresia(idMembresia);
          } catch {
            mapaCuotas[idMembresia] = [];
          }
        }),
      );
      setCuotasPorMembresia(mapaCuotas);
    } catch (err) {
      setErrorCarga(
        err instanceof Error ? err.message : 'No se pudieron cargar las membresías.',
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const iniciar = async () => {
      await cargarDatos();
    };
    iniciar();
  }, []);

  const obtenerCuotasPendientes = (membresia: Membresia): PagoCuota[] => {
    if (membresia.estadoMembresia === 'cancelada') return [];
    const cuotas = cuotasPorMembresia[membresia.id] ?? [];
    return cuotas.filter((c) => c.fechaPago === null || c.fechaPago === undefined);
  };

  const contratarPlan = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    const usuario = obtenerUsuarioLogueado();
    if (!usuario) {
      setError('No se encontró la sesión del usuario.');
      return;
    }

    try {
      await crearMembresia({ clienteId: usuario.id, planId: Number(planId) });
      setMensaje('Membresía creada en estado pendiente con sus cuotas generadas.');
      setPlanId('');
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo contratar el plan.');
    }
  };

  const cancelarMembresia = async (membresia: Membresia) => {
    const confirmar = window.confirm('¿Estás seguro de que querés cancelar esta membresía?');
    if (!confirmar) return;

    setError('');
    setMensaje('');

    try {
      await modificarMembresia(membresia.id, {
        estadoMembresia: 'cancelada',
      });

      if (membresiaCheckout?.id === membresia.id) {
        setMembresiaCheckout(null);
      }
      setMensaje('Membresía cancelada correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cancelar la membresía.');
    }
  };

  const nombrePlan = (plan: Plan | number) => {
    const id = typeof plan === 'number' ? plan : plan.id;
    return planes.find((p) => p.id === id)?.nombre || `Plan #${id}`;
  };

  const precioCuotaMembresia = (membresia: Membresia): number => {
    const pendientes = obtenerCuotasPendientes(membresia);
    if (pendientes.length > 0) return Number(pendientes[0].monto);
    const idPlan = typeof membresia.plan === 'number' ? membresia.plan : membresia.plan.id;
    const planEncontrado = planes.find((p) => p.id === idPlan);
    return planEncontrado ? Number(planEncontrado.precio) : 0;
  };

  const planesActivos = planes.filter((plan) => plan.activo);

  return (
    <div>
      <h2>Mis membresías</h2>
      {cargando && <p role="status">Cargando membresías…</p>}
      {errorCarga && <div className="mensaje-error">{errorCarga}</div>}
      {error && <div className="mensaje-error">{error}</div>}
      {mensaje && <div className="mensaje-exito">{mensaje}</div>}

      {!cargando && !errorCarga && (
        <>
          <form onSubmit={contratarPlan} className="tarjeta">
            <div className="campos-formulario">
              <h3>Contratar un plan</h3>
              <div className="campo-form">
                <label>Plan:</label>
                <select value={planId} onChange={(e) => setPlanId(e.target.value)} required>
                  <option value="">-- Elegir un plan --</option>
                  {planesActivos.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.nombre} (${plan.precio} - {plan.duracionEnMeses} mes/es)
                    </option>
                  ))}
                </select>
              </div>
              {planesActivos.length === 0 && <p>No hay planes disponibles para contratar.</p>}
              <button type="submit" className="btn btn-lima" disabled={planesActivos.length === 0}>
                Contratar plan
              </button>
            </div>
          </form>

          <div className="tarjeta">
            <h3>Membresías contratadas</h3>
            {membresias.length === 0 ? (
              <p>Todavía no tenés membresías.</p>
            ) : (
              <table className="tabla-crud">
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Inicio</th>
                    <th>Fin</th>
                    <th>Estado</th>
                    <th>Cuotas</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {membresias.map((membresia) => {
                    const pendientes = obtenerCuotasPendientes(membresia);
                    const noAdeuda =
                      membresia.estadoMembresia === 'activa' && pendientes.length === 0;

                    return (
                      <tr key={membresia.id}>
                        <td>{nombrePlan(membresia.plan)}</td>
                        <td>{membresia.fechaInicio.slice(0, 10)}</td>
                        <td>{membresia.fechaFin.slice(0, 10)}</td>
                        <td>{membresia.estadoMembresia}</td>
                        <td>
                          {membresia.estadoMembresia === 'cancelada' ? (
                            <span>-</span>
                          ) : noAdeuda ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                backgroundColor: '#dcfce7',
                                color: '#166534',
                                fontWeight: 600,
                                fontSize: '0.85rem',
                              }}
                            >
                              No adeuda cuotas
                            </span>
                          ) : (
                            <span>
                              {pendientes.length}{' '}
                              {pendientes.length === 1 ? 'cuota pendiente' : 'cuotas pendientes'}
                            </span>
                          )}
                        </td>
                        <td className="acciones-celda">
                          {membresia.estadoMembresia !== 'cancelada' && pendientes.length > 0 && (
                            <button
                              className="btn btn-lima"
                              onClick={() => {
                                setError('');
                                setMensaje('');
                                setMembresiaCheckout(membresia);
                              }}
                            >
                              Pagar cuotas con Mercado Pago
                            </button>
                          )}

                          {(membresia.estadoMembresia === 'activa' ||
                            membresia.estadoMembresia === 'pendiente') && (
                            <button
                              className="btn btn-gris"
                              onClick={() => cancelarMembresia(membresia)}
                            >
                              Cancelar membresía
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {membresiaCheckout && (
            <CheckoutMercadoPago
              membresia={membresiaCheckout}
              nombrePlan={nombrePlan(membresiaCheckout.plan)}
              cuotasPendientesCount={obtenerCuotasPendientes(membresiaCheckout).length}
              montoCuota={precioCuotaMembresia(membresiaCheckout)}
              onCerrar={() => setMembresiaCheckout(null)}
              onError={setError}
              onPagoExitoso={async (msg) => {
                setMensaje(msg);
                setMembresiaCheckout(null);
                await cargarDatos();
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
