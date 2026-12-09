import { useEffect, useState } from 'react';
import type { Rutina } from '../../models/Rutina';
import type { EjercicioRutina } from '../../models/EjercicioRutina';
import { obtenerRutinas } from '../../services/rutinaService';
import { obtenerEjerciciosRutina } from '../../services/ejercicioRutinaService';
import { AccionListado, ListadoCrud } from '../../components/ListadoCrud';
import './MisRutinasList.css';

export function MisRutinasList() {
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [todosRenglones, setTodosRenglones] = useState<EjercicioRutina[]>([]);
  const [rutinaDetalle, setRutinaDetalle] = useState<Rutina | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarRutinas = async () => {
      try {
        const [lista, renglones] = await Promise.all([
          obtenerRutinas(),
          obtenerEjerciciosRutina(),
        ]);
        setRutinas(lista);
        setTodosRenglones(renglones);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar tus rutinas.');
      } finally {
        setCargando(false);
      }
    };
    cargarRutinas();
  }, []);

  const renglonesDeDetalle = rutinaDetalle
    ? todosRenglones.filter((er) => {
        const idRut = typeof er.rutina === 'object' ? er.rutina.id : er.rutina;
        return idRut === rutinaDetalle.id;
      })
    : [];

  const diasDeRutina = (['A', 'B', 'C', 'D'] as const)
    .map((dia) => ({
      dia,
      ejercicios: renglonesDeDetalle
        .filter((renglon) => renglon.dia === dia)
        .sort((a, b) => a.orden - b.orden),
    }))
    .filter((grupo) => grupo.ejercicios.length > 0);

  const nombreEntrenador = rutinaDetalle
    ? typeof rutinaDetalle.entrenador === 'number'
      ? `Entrenador #${rutinaDetalle.entrenador}`
      : `${rutinaDetalle.entrenador.nombre} ${rutinaDetalle.entrenador.apellido}`.trim()
    : '';

  return (
    <div>
      <h2>Mis rutinas</h2>
      {cargando && <p role="status">Cargando rutinas…</p>}
      {error && <div className="mensaje-error">{error}</div>}
      {!cargando && !error && (
        <ListadoCrud titulo="Rutinas asignadas">
          {rutinas.length === 0 ? (
            <p>Todavía no tenés rutinas asignadas por un entrenador.</p>
          ) : (
            <table className="tabla-crud">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rutinas.map((rutina) => (
                  <tr key={rutina.id}>
                    <td>{rutina.id}</td>
                    <td className="listado-nombre">{rutina.nombre}</td>
                    <td>{rutina.descripcion}</td>
                    <td>
                      <span className={`etiqueta-estado estado-${rutina.estado}`}>
                        {rutina.estado}
                      </span>
                    </td>
                    <td className="acciones-celda listado-acciones">
                      <AccionListado
                        accion="detalle"
                        etiqueta={`Ver detalle rutina #${rutina.id}`}
                        onClick={() => setRutinaDetalle(rutina)}
                      >
                        Ver detalle
                      </AccionListado>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </ListadoCrud>
      )}

      {rutinaDetalle && (
        <section className="rutina-detalle" aria-labelledby="rutina-detalle-titulo">
          <header className="rutina-detalle__encabezado">
            <div>
              <span className="rutina-detalle__sobrelinea">Plan de entrenamiento</span>
              <h3 id="rutina-detalle-titulo">{rutinaDetalle.nombre}</h3>
              <p>{rutinaDetalle.descripcion || 'Sin indicaciones generales.'}</p>
            </div>
            <div className="rutina-detalle__acciones">
              <span className={`etiqueta-estado estado-${rutinaDetalle.estado}`}>
                {rutinaDetalle.estado}
              </span>
              <button
                type="button"
                onClick={() => setRutinaDetalle(null)}
                className="btn btn-gris"
              >
                Cerrar detalle
              </button>
            </div>
          </header>

          <div className="rutina-detalle__metadatos">
            <div className="rutina-detalle__dato">
              <span>Entrenador</span>
              <strong>{nombreEntrenador}</strong>
            </div>
            <div className="rutina-detalle__dato">
              <span>Ejercicios asignados</span>
              <strong>{renglonesDeDetalle.length}</strong>
            </div>
            <div className="rutina-detalle__dato">
              <span>Días planificados</span>
              <strong>{diasDeRutina.length}</strong>
            </div>
          </div>

          {diasDeRutina.length === 0 ? (
            <div className="rutina-detalle__vacio">
              <span aria-hidden="true">—</span>
              <p>Esta rutina todavía no tiene ejercicios cargados.</p>
            </div>
          ) : (
            <div className="rutina-detalle__dias">
              {diasDeRutina.map(({ dia, ejercicios }) => (
                <section className="rutina-dia" key={dia} aria-labelledby={`rutina-dia-${dia}`}>
                  <header className="rutina-dia__encabezado">
                    <div>
                      <span className="rutina-dia__sobrelinea">Jornada</span>
                      <h4 id={`rutina-dia-${dia}`}>Día {dia}</h4>
                    </div>
                    <span className="rutina-dia__cantidad">
                      {ejercicios.length} {ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}
                    </span>
                  </header>

                  <ol className="rutina-dia__lista">
                    {ejercicios.map((renglon) => {
                      const ejercicio = typeof renglon.ejercicio === 'object'
                        ? renglon.ejercicio
                        : null;
                      return (
                        <li className="rutina-ejercicio" key={renglon.id}>
                          <span className="rutina-ejercicio__orden">{renglon.orden}</span>
                          <div className="rutina-ejercicio__contenido">
                            <h5>{ejercicio?.nombre ?? `Ejercicio #${renglon.ejercicio}`}</h5>
                            {ejercicio?.descripcion && <p>{ejercicio.descripcion}</p>}
                          </div>
                          <div
                            className="rutina-ejercicio__metricas"
                            aria-label={`${renglon.series} series de ${renglon.repeticiones} repeticiones`}
                          >
                            <span><strong>{renglon.series}</strong> series</span>
                            <span><strong>{renglon.repeticiones}</strong> reps</span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
