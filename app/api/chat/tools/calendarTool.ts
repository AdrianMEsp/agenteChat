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
        const res = await fetch(`${CAL}/slots?apiKey=${KEY}` +
            `&startTime=${dateRange.from}` +
            `&endTime=${dateRange.to}` +
            `&eventTypeId=${process.env.CAL_EVENT_TYPE_ID}`);
        const { slots } = await res.json();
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
        const { uid } = await res.json();
        return { confirmed: true, bookingId: uid };
    },
});