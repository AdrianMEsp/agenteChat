import { z } from 'zod';
import { tool } from 'ai';
import { triggerEmailWorkflow } from '@/app/lib/mcp/resend';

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

        console.log(lead);
        
        /* const savedLead = await saveLead(lead); // DB
        await triggerEmailWorkflow({ // Email
            to: lead.email, leadId: savedLead.id,
        });
        return {
            status: 'qualified',
            leadId: savedLead.id,
            nextStep: 'schedule_appointment',
        }; */
    },
});
