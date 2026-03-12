// OPCION 1: SDK Directo (empieza aqui)

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function triggerEmailWorkflow({ to, leadId }: { to: string, leadId: string }) {
    // Tip: primero loguea, luego conecta la API real
    console.log(`[EMAIL] Enviando a ${to}`);
    const { data, error } = await resend.emails.send({
        from: 'ventas@tuempresa.com',
        to,
        subject: 'Gracias por tu interes!',
        html: `<p>Lead ID: ${leadId}</p>`,
    });
    if (error) throw new Error(error.message);
    return data;
}
