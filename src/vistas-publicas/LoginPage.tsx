import { useState } from 'react';
import { loginUsuario, obtenerPerfilActual } from '../services/authService';
import {
  guardarUsuarioAutenticado,
  limpiarUsuarioAutenticado,
  type UsuarioAutenticado,
} from '../utils/auth';

interface LoginPageProps {
  avisoSesion?: string;
  onLoginSuccess: (token: string, usuario: UsuarioAutenticado) => void;
  onGoToRegister: () => void;
}

export function LoginPage({ avisoSesion, onLoginSuccess, onGoToRegister }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [contrasenia, setContrasenia] = useState('');
  const [error, setError] = useState('');
  const [mostrarContrasenia, setMostrarContrasenia] = useState(false);

  const handleLoginSubmit = async (evento: React.SubmitEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setError('');

    try {
      // El backend devuelve el token a través del servicio
      const token = await loginUsuario(email, contrasenia);

      // El backend valida el token y devuelve el perfil desde un endpoint autenticado.
      localStorage.setItem('token', token);
      const usuario = await obtenerPerfilActual();
      guardarUsuarioAutenticado(usuario);

      // Notificamos a App.tsx
      onLoginSuccess(token, usuario);
    } catch (err: unknown) {
      localStorage.removeItem('token');
      localStorage.removeItem('rol');
      limpiarUsuarioAutenticado();
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocurrió un error desconocido');
      }
    }
  };

  return (
    <main className="acceso-pagina">
      <div className="acceso-contenido">
        <div className="marca-gym acceso-marca">
          <div>
            <span>NEXUS</span> GYM
          </div>
        </div>

        <section className="acceso-tarjeta" aria-labelledby="login-titulo">
          <div className="acceso-encabezado">
            <h1 id="login-titulo">Iniciar Sesión</h1>
            <p>Ingresá tus credenciales para continuar</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="acceso-formulario">
            {avisoSesion && (
              <div className="mensaje-error" role="status">
                {avisoSesion}
              </div>
            )}
            {error && (
              <div className="mensaje-error" role="alert">
                {error}
              </div>
            )}

            <div className="campo-form">
              <label htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                required
                placeholder="tu@email.com"
              />
            </div>

            
            <div className="campo-form">
              <label htmlFor="login-contrasenia">Contraseña</label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  id="login-contrasenia"
                  type={mostrarContrasenia ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={contrasenia}
                  onChange={(evento) => setContrasenia(evento.target.value)}
                  required
                  placeholder="••••••••"
                  style={{ flex: 1, minWidth: 0 }}
                />

                <button
                  type="button"
                  onClick={() => setMostrarContrasenia(!mostrarContrasenia)}
                  className="btn-ojo"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
                    {!mostrarContrasenia && <circle cx="12" cy="12" r="3" />}
                    {mostrarContrasenia && <path d="M3 3l18 18" />}
                  </svg>
                </button>
              </div>
            </div>


            <button type="submit" className="btn btn-lima">
              Ingresar
            </button>
          </form>

          <div className="acceso-pie">
            ¿No tenés cuenta?{' '}
            <button
              type="button"
              onClick={onGoToRegister}
              className="acceso-enlace"
            >
              Registrate
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
