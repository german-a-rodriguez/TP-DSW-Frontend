export type EstadoInscripcion = 'activa' | 'finalizada';

export interface Inscripcion {
  cliente: number | { id: number; nombre?: string; apellido?: string };
  clase: number | { id: number };
  fechaInscripcion: string;
  estadoInscripcion: EstadoInscripcion;
}

export interface CrearInscripcion {
  clienteId: number;
  claseId: number;
}
