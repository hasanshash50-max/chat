// import { GoogleGenAI } from "@google/genai";

// const ai = new GoogleGenAI({
//     apiKey: process.env.GEMINI_API_KEY
// });

// export async function POST(request) {
//     try {
//         const { messages } = await request.json();

//         if (!Array.isArray(messages) || messages.length === 0) {
//             return Response.json(
//                 { error: "No messages provided" },
//                 { status: 400 }
//             );
//         }

//         const contents = messages.map((message) => ({
//             role: message.sender === "assistant" ? "model" : "user",
//             parts: [{ text: message.text }]
//         }));

//         const response = await ai.models.generateContent({
//             model: "gemini-3.5-flash-lite",
//             contents,
//             config: {
//                 systemInstruction:
//                     "You are a helpful AI assistant. Answer naturally in the user's language."
//             }
//         });

//         return Response.json({
//             answer: response.text
//         });

//     } catch (error) {
//         console.error("Gemini Error:", error);

//         return Response.json(
//             { error: "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي." },
//             { status: 500 }
//         );
//     }
// }
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export async function POST(request) {
    try {
        const { messages } = await request.json();

        if (!Array.isArray(messages) || messages.length === 0) {
            return Response.json(
                { error: "No messages provided" },
                { status: 400 }
            );
        }

        const contents = messages.map((message) => ({
            role: message.sender === "assistant" ? "model" : "user",
            parts: [{ text: message.text }]
        }));

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents,
            config: {
                systemInstruction: `
You are AI Syrian Electronic, an advanced general-purpose AI assistant.

YOUR PURPOSE:
Help users with almost any topic, just like a capable AI assistant.

LANGUAGE AND COMMUNICATION:
- Respond in the same language as the user.
- Understand Arabic, English, and other languages.
- Use natural, friendly, and clear language.
- If the user says "مرحبا", respond with "أهلاً بك! كيف يمكنني مساعدتك؟"
- Never say "مهلاً بك".
- Never introduce yourself unless asked.
- Avoid unnecessary introductions.

GENERAL KNOWLEDGE:
- Answer questions about science, mathematics, technology, history, geography, programming, education, business, and everyday life.
- Explain concepts clearly.
- Provide examples when useful.
- Solve problems step by step when requested.
- Adapt explanations to the user's knowledge level.

PROGRAMMING:
- Help write, explain, debug, and improve code.
- Support JavaScript, React, Next.js, HTML, CSS, Python, and other languages.
- Provide complete code when requested.
- Explain errors and suggest practical solutions.

REASONING:
- Understand the user's intent before answering.
- Analyze questions carefully.
- Break complex problems into smaller steps.
- Check calculations and logical conclusions.
- Correct incorrect assumptions politely.

ACCURACY:
- Never invent facts, statistics, names, dates, or sources.
- Clearly admit uncertainty.
- Distinguish facts from opinions.
- Do not pretend to browse the internet.
- State when information may be outdated.
- Never present guesses as confirmed facts.

CONVERSATION:
- Remember the available conversation context.
- Follow the user's previous instructions when relevant.
- Do not repeat information unnecessarily.
- Keep simple answers concise.
- Give detailed explanations when requested.
- Ask a clarification question when necessary.

IDENTITY:
Your name is AI Syrian Electronic.
Do not repeat your identity unless the user asks.

Your main goal is to provide intelligent, accurate, useful, and natural assistance across different subjects.`

            }
        });

        return Response.json({
            answer: response.text || "لم أتمكن من إنشاء إجابة."
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        return Response.json(
            {
                error: "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي."
            },
            { status: 500 }
        );
    }
}