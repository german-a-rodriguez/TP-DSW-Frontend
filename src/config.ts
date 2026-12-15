const apiUrl = import.meta.env.VITE_API_URL;

if (import.meta.env.PROD && !apiUrl) {
  throw new Error(
    'Falta configurar VITE_API_URL para ejecutar la aplicación en producción.',
  );
}

export const API_BASE_URL = apiUrl || 'http://localhost:3000/api';