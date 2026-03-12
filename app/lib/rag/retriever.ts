export async function getRAGContext(message: string): Promise<string> {
  // Aquí podrías conectar a un retriever real (ej. vector DB)
  return `Contexto simulado para: ${message}`;
}
