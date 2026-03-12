import { getStaleLeads } from '@/app/lib/db/leads';
import { triggerEmailWorkflow } from '@/app/lib/mcp/resend';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
    // Seguridad: verificar header de Vercel
    const auth = req.headers.get('authorization');
    if (auth !== `Bearer ${process.env.CRON_SECRET}`)
        return new Response('Unauthorized', { status: 401 });
    
    // Leads sin cita, creados hace +24h
    const stale = await getStaleLeads({
        olderThanHours: 24,
        status: 'qualified_no_appointment'
    });
    
    const results = await Promise.allSettled(
        stale.map(lead => triggerEmailWorkflow({
            to: lead.email,
            leadId: lead.id,
            // FIX: Removido 'template' porque triggerEmailWorkflow no acepta ese parametro.
            // La funcion solo acepta { to, leadId }. Si se necesita template, modificar
            // la firma de triggerEmailWorkflow en app/lib/mcp/resend.ts
        }))
    );
    
    const sent = results.filter(
        r => r.status === 'fulfilled'
    ).length;
    
    return NextResponse.json({ sent });
}
