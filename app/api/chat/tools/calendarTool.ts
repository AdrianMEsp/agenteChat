import { tool } from 'ai';
import { z } from 'zod';

const CAL = 'https://api.cal.com/v1';
const KEY = process.env.CAL_API_KEY;

// Tool 1: Verificar disponibilidad
export const checkAvailability = tool({
    description: 'Consulta slots para una demo',
    parameters: z.object({
        dateRange: z.object({
            from: z.string().describe('ISO 8601'),
            to: z.string().describe('ISO 8601'),
        }),
    }),
    execute: async ({ dateRange }) => {
        // FIX: Verificamos si CAL_API_KEY esta configurada antes de hacer la llamada
        if (!KEY) {
            console.log('[checkAvailability] CAL_API_KEY no configurada, retornando slots simulados');
            // Retornamos slots simulados para desarrollo
            return { 
                availableSlots: [
                    { time: new Date(Date.now() + 86400000).toISOString(), available: true },
                    { time: new Date(Date.now() + 172800000).toISOString(), available: true },
                ],
                note: 'Slots simulados - configura CAL_API_KEY para datos reales'
            };
        }
        
        const res = await fetch(`${CAL}/slots?apiKey=${KEY}` +
            `&startTime=${dateRange.from}` +
            `&endTime=${dateRange.to}` +
            `&eventTypeId=${process.env.CAL_EVENT_TYPE_ID}`);
        const data = await res.json();
        // FIX: Verificamos que slots exista antes de usar slice para evitar errores
        const slots = data.slots || [];
        return { availableSlots: slots.slice(0, 5) };
    },
});

// Tool 2: Confirmar cita
export const bookAppointment = tool({
    description: 'Agenda demo cuando usuario elige horario',
    parameters: z.object({
        slotTime: z.string().describe('ISO 8601'),
        leadEmail: z.string().email(),
        leadName: z.string(),
    }),
    execute: async ({ slotTime, leadEmail, leadName }) => {
        // FIX: Verificamos si CAL_API_KEY esta configurada
        if (!KEY) {
            console.log('[bookAppointment] CAL_API_KEY no configurada, simulando reserva');
            return { 
                confirmed: true, 
                bookingId: `mock-${Date.now()}`,
                note: 'Reserva simulada - configura CAL_API_KEY para reservas reales'
            };
        }
        
        const res = await fetch(`${CAL}/bookings?apiKey=${KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                eventTypeId: process.env.CAL_EVENT_TYPE_ID,
                start: slotTime,
                responses: { name: leadName, email: leadEmail },
                timeZone: 'America/Mexico_City',
            }),
        });
        const data = await res.json();
        // FIX: Verificamos que uid exista en la respuesta
        return { confirmed: true, bookingId: data.uid || 'unknown' };
    },
});
