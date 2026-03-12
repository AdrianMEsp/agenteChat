import { streamText } from 'ai';
import { captureLead } from './tools/leadTool';
import { checkAvailability, bookAppointment } from './tools/calendarTool';
import { getRAGContext } from '@/app/lib/rag/retriever';
import { createOpenAI } from "@ai-sdk/openai";

export const maxDuration = 60;

// FIX: createOpenAI configura el proveedor de OpenAI con la API key desde variables de entorno
const openai = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
    const { messages } = await req.json();
    const lastMsg = messages.at(-1)?.content ?? '';
    const ragContext = await getRAGContext(lastMsg);
    
    const result = streamText({
        // FIX: El nombre del modelo era 'gpt-4o mini' (con espacio), debe ser 'gpt-4o-mini' (con guion)
        model: openai('gpt-4o-mini'),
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
    
    // FIX: useChat de @ai-sdk/react espera toDataStreamResponse() para procesar correctamente
    // las respuestas con tools. toTextStreamResponse() solo envia texto plano.
    return result.toDataStreamResponse();
}
