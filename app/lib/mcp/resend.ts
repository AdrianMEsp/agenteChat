// OPCION 1: SDK Directo (empieza aqui)

import { Resend } from 'resend';

// FIX: Inicializamos Resend solo si la API key esta disponible
const resend = process.env.RESEND_API_KEY 
    ? new Resend(process.env.RESEND_API_KEY) 
    : null;

export async function triggerEmailWorkflow({ to, leadId }: { to: string, leadId: string }) {
    // Tip: primero loguea, luego conecta la API real
    console.log(`[EMAIL] Enviando a ${to}`);
    
    // FIX: Si no hay API key configurada, simulamos el envio para desarrollo
    if (!resend) {
        console.log(`[EMAIL] RESEND_API_KEY no configurada. Simulando envio a ${to} para lead ${leadId}`);
        return { id: `mock-email-${Date.now()}`, simulated: true };
    }
    
    const { data, error } = await resend.emails.send({
        from: 'ventas@tuempresa.com',
        to,
        subject: 'Gracias por tu interes!',
        html: `<p>Lead ID: ${leadId}</p>`,
    });
    if (error) throw new Error(error.message);
    return data;
}
