import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    vertexai: false,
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
                systemInstruction:
                    "You are a helpful AI assistant. Answer naturally in the user's language."
            }
        });

        return Response.json({
            answer: response.text
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        return Response.json(
            { error: "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي." },
            { status: 500 }
        );
    }
}