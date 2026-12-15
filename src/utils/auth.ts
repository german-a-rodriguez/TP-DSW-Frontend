export interface UsuarioAutenticado {
  id: number;
  nombre: string;
  apellido: string;
  rol: 'admin' | 'entrenador' | 'cliente';
}

// Este perfil solo se carga desde el endpoint autenticado /me; no se decodifica el JWT en el cliente.
let usuarioAutenticado: UsuarioAutenticado | null = null;

export function guardarUsuarioAutenticado(usuario: UsuarioAutenticado) {
  usuarioAutenticado = usuario;
}

export function limpiarUsuarioAutenticado() {
  usuarioAutenticado = null;
}

export function obtenerUsuarioLogueado(): UsuarioAutenticado | null {
  return usuarioAutenticado;
}

// Arma los headers básicos para enviar en cada fetch al backend incluyendo el token JWT
export function obtenerHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
}

// Une los mensajes de error cuando el backend devuelve { message, errores: [...] }
export function obtenerMensajeError(data: {
  message?: string;
  errores?: string[];
}) {
  if (data && Array.isArray(data.errores) && data.errores.length > 0) {
    return data.errores.join(' | ');
  }
  return data?.message || 'Ocurrió un error en el servidor';
}
