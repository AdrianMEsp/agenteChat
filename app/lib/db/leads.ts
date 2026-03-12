// FIX: El archivo original importaba Prisma desde './client' pero ese archivo no existe
// y Prisma no esta instalado. Por ahora usamos un mock en memoria para que el proyecto
// compile y funcione. Cuando se configure una DB real, reemplazar estas funciones.

// Tipo para los leads
interface Lead {
  id: string;
  name: string;
  email: string;
  budget: number;
  interest: string;
  status: string;
  createdAt: Date;
}

// FIX: Almacenamiento temporal en memoria (se pierde al reiniciar el servidor)
// TODO: Reemplazar con Prisma u otra DB cuando este configurada
const leadsStore: Lead[] = [];

export async function saveLead(lead: Omit<Lead, 'id' | 'createdAt' | 'status'>): Promise<Lead> {
  const newLead: Lead = {
    ...lead,
    id: `lead-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    status: 'qualified',
    createdAt: new Date(),
  };
  leadsStore.push(newLead);
  console.log('[saveLead] Lead guardado en memoria:', newLead);
  return newLead;
}

export async function getStaleLeads({ olderThanHours, status }: { olderThanHours: number, status: string }): Promise<Lead[]> {
  const cutoff = new Date(Date.now() - olderThanHours * 3600 * 1000);
  // FIX: Filtramos los leads del store en memoria
  return leadsStore.filter(lead => 
    lead.createdAt < cutoff && lead.status === status
  );
}
