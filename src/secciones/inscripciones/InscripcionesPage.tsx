import { useEffect, useState } from 'react';
import { ListadoCrud } from '../../components/ListadoCrud';
import type { Clase } from '../../models/Clase';
import type { Inscripcion } from '../../models/Inscripcion';
import type { Usuario } from '../../models/Usuario';
import { obtenerClases } from '../../services/claseService';
import {
  cancelarInscripcion,
  crearInscripcion,
  finalizarInscripcion,
  obtenerInscripciones,
} from '../../services/inscripcionService';
import { obtenerUsuarios } from '../../services/usuarioService';
import { obtenerUsuarioLogueado } from '../../utils/auth';

export function InscripcionesPage() {
  const usuario = obtenerUsuarioLogueado();
  const esAdmin = usuario?.rol === 'admin';
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [clases, setClases] = useState<Clase[]>([]);
  const [clientes, setClientes] = useState<Usuario[]>([]);
  const [clienteId, setClienteId] = useState('');
  const [claseId, setClaseId] = useState('');
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = async () => {
    const [listaInscripciones, listaClases] = await Promise.all([
      obtenerInscripciones(),
      obtenerClases(),
    ]);
    setInscripciones(listaInscripciones);
    setClases(listaClases);
  };

  useEffect(() => {
    let cancelado = false;
    const iniciar = async () => {
      try {
        const [listaInscripciones, listaClases] = await Promise.all([
          obtenerInscripciones(),
          obtenerClases(),
        ]);
        if (cancelado) return;
        setInscripciones(listaInscripciones);
        setClases(listaClases);
        if (esAdmin) {
          const listaUsuarios = await obtenerUsuarios();
          if (!cancelado) setClientes(listaUsuarios.filter((u) => u.rol === 'cliente'));
        }
      } catch (err) {
        if (!cancelado) {
          setError(err instanceof Error ? err.message : 'No se pudieron cargar las inscripciones.');
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    };
    void iniciar();
    return () => {
      cancelado = true;
    };
  }, [esAdmin]);

  const idCliente = (inscripcion: Inscripcion) =>
    typeof inscripcion.cliente === 'number' ? inscripcion.cliente : inscripcion.cliente.id;
  const idClase = (inscripcion: Inscripcion) =>
    typeof inscripcion.clase === 'number' ? inscripcion.clase : inscripcion.clase.id;

  const nombreClase = (clase: Clase) =>
    `#${clase.id} · ${clase.disciplina?.nombre ?? 'Clase'} · ${clase.diaSemana} ${clase.horaInicio}–${clase.horaFin}`;

  const nombreCliente = (inscripcion: Inscripcion) => {
    if (typeof inscripcion.cliente === 'object' && inscripcion.cliente.nombre) {
      return `${inscripcion.cliente.nombre} ${inscripcion.cliente.apellido ?? ''}`.trim();
    }
    if (usuario?.id === idCliente(inscripcion)) return `${usuario.nombre} ${usuario.apellido}`;
    const cliente = clientes.find((item) => item.id === idCliente(inscripcion));
    return cliente ? `${cliente.nombre} ${cliente.apellido}` : `Cliente #${idCliente(inscripcion)}`;
  };

  const guardarInscripcion = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!esAdmin || procesando) return;
    setError('');
    setMensaje('');
    setProcesando(true);
    try {
      await crearInscripcion({ clienteId: Number(clienteId), claseId: Number(claseId) });
      setClienteId('');
      setClaseId('');
      await cargarDatos();
      setMensaje('Inscripción creada correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la inscripción.');
    } finally {
      setProcesando(false);
    }
  };

  const cancelar = async (inscripcion: Inscripcion) => {
    if (!window.confirm('¿Cancelar esta inscripción? Se liberará el cupo de la clase.')) return;
    setError('');
    setMensaje('');
    setProcesando(true);
    try {
      await cancelarInscripcion(
        idCliente(inscripcion),
        idClase(inscripcion),
        inscripcion.fechaInscripcion,
      );
      await cargarDatos();
      setMensaje('Inscripción cancelada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cancelar la inscripción.');
    } finally {
      setProcesando(false);
    }
  };

  const finalizar = async (inscripcion: Inscripcion) => {
    if (!window.confirm('¿Marcar esta inscripción como finalizada?')) return;
    setError('');
    setMensaje('');
    setProcesando(true);
    try {
      await finalizarInscripcion(inscripcion);
      await cargarDatos();
      setMensaje('Inscripción marcada como finalizada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo finalizar la inscripción.');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div>
      <h2>{esAdmin ? 'Gestión de inscripciones' : 'Mis inscripciones'}</h2>
      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {mensaje && <p className="mensaje-exito" role="status">{mensaje}</p>}

      {esAdmin && !cargando && (
        <form className="tarjeta" onSubmit={guardarInscripcion}>
          <h3>Inscribir cliente a una clase</h3>
          <fieldset className="campos-formulario" disabled={procesando}>
            <div className="grilla-form">
              <div className="campo-form">
                <label htmlFor="inscripcion-cliente">Cliente</label>
                <select id="inscripcion-cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)} required>
                  <option value="">-- Elegir cliente --</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>{cliente.nombre} {cliente.apellido}</option>
                  ))}
                </select>
              </div>
              <div className="campo-form">
                <label htmlFor="inscripcion-clase">Clase</label>
                <select id="inscripcion-clase" value={claseId} onChange={(e) => setClaseId(e.target.value)} required>
                  <option value="">-- Elegir clase --</option>
                  {clases.map((clase) => {
                    const cupos = clase.cuposDisponibles ?? clase.cupos;
                    return (
                      <option key={clase.id} value={clase.id} disabled={cupos <= 0}>
                        {nombreClase(clase)} ({cupos} cupos disponibles)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-lima">
              {procesando ? 'Procesando…' : 'Crear inscripción'}
            </button>
          </fieldset>
        </form>
      )}

      {cargando ? (
        <p role="status">Cargando inscripciones…</p>
      ) : (
        <ListadoCrud titulo={esAdmin ? 'Historial de inscripciones' : 'Mis inscripciones'}>
          <table className="tabla-crud">
            <thead>
              <tr>
                {esAdmin && <th>Cliente</th>}
                <th>Clase</th>
                <th>Fecha de inscripción</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {inscripciones.length === 0 ? (
                <tr><td colSpan={esAdmin ? 5 : 4}>No hay inscripciones registradas.</td></tr>
              ) : (
                inscripciones.map((inscripcion) => {
                  const clase = clases.find((item) => item.id === idClase(inscripcion));
                  const activa = inscripcion.estadoInscripcion === 'activa';
                  return (
                    <tr key={`${idCliente(inscripcion)}-${idClase(inscripcion)}-${inscripcion.fechaInscripcion}`}>
                      {esAdmin && <td>{nombreCliente(inscripcion)}</td>}
                      <td>{clase ? nombreClase(clase) : `Clase #${idClase(inscripcion)}`}</td>
                      <td>{inscripcion.fechaInscripcion.slice(0, 10)}</td>
                      <td>{inscripcion.estadoInscripcion}</td>
                      <td className="acciones-celda listado-acciones">
                        {esAdmin && activa && (
                          <button type="button" className="btn btn-lima" disabled={procesando} onClick={() => finalizar(inscripcion)}>
                            Finalizar
                          </button>
                        )}
                        {activa && (
                          <button type="button" className="btn btn-gris" disabled={procesando} onClick={() => cancelar(inscripcion)}>
                            Cancelar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </ListadoCrud>
      )}
    </div>
  );
}
