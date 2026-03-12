import { streamText } from 'ai';
import { captureLead } from './tools/leadTool';
import { checkAvailability, bookAppointment } from './tools/calendarTool';
import { getRAGContext } from '@/app/lib/rag/retriever';
import { createOpenAI } from "@ai-sdk/openai";

export const maxDuration = 60;

const openai = createOpenAI({
apiKey: process.env.OPENAI_API_KEY, // Replace with your actual API key
});

export async function POST(req: Request) {
    const { messages } = await req.json();
    const lastMsg = messages.at(-1)?.content ?? '';
    const ragContext = await getRAGContext(lastMsg);
    const result = streamText({
        model: openai('gpt-4o mini'),
        system: `
 Eres un Agente de Ventas Autonomo.
 Recolecta: nombre, email, presupuesto, interes.
 SOLO llama captureLead cuando tengas TODO.
 Nunca inventes datos del usuario.
 CONTEXTO RAG: ${ragContext}`,
        messages,
        tools: {
            captureLead, // Qualifica y guarda
            checkAvailability, // Slots de Cal.com
            bookAppointment, // Confirma cita
        },
        
        maxSteps: 5, // Permite multi-step tool calling
    });
    //return result.toDataStreamResponse();
    return result.toTextStreamResponse();
}