import { z } from 'zod';
import { tool } from 'ai';
// FIX: Comentado el import de triggerEmailWorkflow ya que la funcionalidad de DB/email
// esta deshabilitada por ahora (no hay Prisma configurado)
// import { triggerEmailWorkflow } from '@/app/lib/mcp/resend';

// 1. Schema: el agente NO actua sin estos 4 campos
export const leadSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    budget: z.number().min(0),
    interest: z.enum(['bajo', 'medio', 'alto']),
});

export type QualifiedLead = z.infer<typeof leadSchema>;

// 2. La Tool que el LLM puede llamar
export const captureLead = tool({
    description: `
 Llama SOLO cuando tengas nombre, email,
 presupuesto e interes. No inventes datos.`,
    parameters: leadSchema,
    execute: async (lead: QualifiedLead) => {
        // FIX: La funcion execute DEBE retornar un valor para que el agente pueda
        // procesar la respuesta. Sin return, el tool call falla silenciosamente.
        console.log('[captureLead] Lead capturado:', lead);
        
        // TODO: Descomentar cuando Prisma este configurado:
        // const savedLead = await saveLead(lead);
        // await triggerEmailWorkflow({ to: lead.email, leadId: savedLead.id });
        
        // FIX: Retornamos un objeto con el resultado para que el agente continue el flujo
        return {
            status: 'qualified',
            leadId: `temp-${Date.now()}`, // ID temporal hasta que se configure la DB
            lead: lead,
            nextStep: 'schedule_appointment',
            message: `Lead ${lead.name} capturado exitosamente con interes ${lead.interest}`,
        };
    },
});
