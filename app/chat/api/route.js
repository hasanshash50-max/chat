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

        const conversation = messages
            .map((message) => {
                const role =
                    message.sender === "assistant"
                        ? "Assistant"
                        : "User";

                return `${role}: ${message.text}`;
            })
            .join("\n\n");

        const response = await ai.interactions.create({
            model: "gemini-3.8-flash",
            input: conversation,
            tools: [
                { type: "google_search" }
            ],
            system_instruction:
                "You are a highly reliable AI assistant. Answer naturally in the user's language. Use Google Search when information may be recent, changing, or needs verification. Prefer reliable sources. Never invent facts or sources. If you are uncertain or cannot verify something, clearly say so. Distinguish confirmed facts from estimates."
        });

        return Response.json({
            answer: response.output_text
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