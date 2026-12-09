import { useEffect, useState } from 'react';
import {
  eliminarUsuario,
  modificarUsuario,
  obtenerUsuarioPorId,
} from '../../services/usuarioService';
import { obtenerUsuarioLogueado } from '../../utils/auth';

export function PerfilPage({ onLogout }: { onLogout: () => void }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [contrasenia, setContrasenia] = useState('');
  const [cargando, setCargando] = useState(true);
  const [perfilCargado, setPerfilCargado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let cancelado = false;
    const cargar = async () => {
      const sesion = obtenerUsuarioLogueado();
      if (!sesion) {
        setError('No se encontró una sesión activa. Iniciá sesión nuevamente.');
        setCargando(false);
        return;
      }

      try {
        const usuario = await obtenerUsuarioPorId(sesion.id);
        if (cancelado) return;
        setNombre(usuario.nombre);
        setApellido(usuario.apellido);
        setNombreUsuario(usuario.nombreUsuario);
        setEmail(usuario.email);
        setTelefono(usuario.telefono ?? '');
        setFechaNacimiento(usuario.fechaNacimiento?.slice(0, 10) ?? '');
        setPerfilCargado(true);
      } catch (err) {
        if (!cancelado) {
          setError(err instanceof Error ? err.message : 'No se pudieron cargar tus datos.');
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    };

    void cargar();
    return () => {
      cancelado = true;
    };
  }, []);

  const guardar = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const usuario = obtenerUsuarioLogueado();
    if (!usuario || guardando) return;

    setGuardando(true);
    setError('');
    setMensaje('');

    const datos: Record<string, unknown> = {
      nombre,
      apellido,
      nombreUsuario,
      email,
      telefono: telefono.trim() || null,
      fechaNacimiento,
    };
    if (contrasenia) datos.contrasenia = contrasenia;

    try {
      await modificarUsuario(usuario.id, datos);
      setContrasenia('');
      setMensaje('Tus datos se guardaron correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron guardar tus datos.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarCuenta = async () => {
    const usuario = obtenerUsuarioLogueado();
    if (!usuario || guardando) return;
    if (!window.confirm('¿Eliminar tu cuenta definitivamente? Esta acción no se puede deshacer.')) return;

    setGuardando(true);
    setError('');
    setMensaje('');
    try {
      await eliminarUsuario(usuario.id);
      onLogout();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la cuenta.');
      setGuardando(false);
    }
  };

  return (
    <div>
      <h2>Mi perfil</h2>
      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {mensaje && <p className="mensaje-exito" role="status">{mensaje}</p>}
      {cargando && <p role="status">Cargando perfil…</p>}

      {!cargando && perfilCargado && (
        <>
          <form className="tarjeta" onSubmit={guardar}>
            <fieldset className="campos-formulario" disabled={guardando}>
              <div className="grilla-form">
                <div className="campo-form">
                  <label htmlFor="perfil-nombre">Nombre</label>
                  <input id="perfil-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={30} required />
                </div>
                <div className="campo-form">
                  <label htmlFor="perfil-apellido">Apellido</label>
                  <input id="perfil-apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} maxLength={30} required />
                </div>
                <div className="campo-form">
                  <label htmlFor="perfil-usuario">Nombre de usuario</label>
                  <input id="perfil-usuario" value={nombreUsuario} onChange={(e) => setNombreUsuario(e.target.value)} maxLength={30} required />
                </div>
                <div className="campo-form">
                  <label htmlFor="perfil-email">Correo electrónico</label>
                  <input id="perfil-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={100} required />
                </div>
                <div className="campo-form">
                  <label htmlFor="perfil-nacimiento">Fecha de nacimiento</label>
                  <input id="perfil-nacimiento" type="date" value={fechaNacimiento} onChange={(e) => setFechaNacimiento(e.target.value)} required />
                </div>
                <div className="campo-form">
                  <label htmlFor="perfil-telefono">Teléfono (opcional)</label>
                  <input id="perfil-telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} maxLength={25} />
                </div>
                <div className="campo-form">
                  <label htmlFor="perfil-contrasenia">Nueva contraseña (opcional)</label>
                  <input id="perfil-contrasenia" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={contrasenia} onChange={(e) => setContrasenia(e.target.value)} />
                  <small>Dejá este campo vacío para conservar tu contraseña actual.</small>
                </div>
              </div>
              <button type="submit" className="btn btn-lima">
                {guardando ? 'Guardando…' : 'Guardar mis datos'}
              </button>
            </fieldset>
          </form>

          <section className="tarjeta">
            <h3>Eliminar mi cuenta</h3>
            <p>El backend puede impedirlo si la cuenta tiene membresías, solicitudes, clases o rutinas asociadas.</p>
            <button type="button" className="btn btn-rojo" onClick={eliminarCuenta} disabled={guardando}>
              Eliminar mi cuenta
            </button>
          </section>
        </>
      )}
    </div>
  );
}
