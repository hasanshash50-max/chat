"use client";

import { useState, useRef, useEffect } from "react";
import "./chat.css";

const hasArabic = (text) => /[\u0600-\u06FF]/.test(text);

function renderText(text) {
    let inCode = false;
    return text.split("\n").map((line, i) => {
        if (line.trim().startsWith("```")) {
            inCode = !inCode;
            return null;
        }
        return (
            <div key={i} className="line" dir={!inCode && hasArabic(line) ? "rtl" : "ltr"}>
                {line || "\u00A0"}
            </div>
        );
    });
}

export default function Chat() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const chatEnd = useRef(null);
    const textArea = useRef(null);

    useEffect(() => {
        chatEnd.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (textArea.current) {
            const area = textArea.current;
            area.style.height = "auto";
            const height = Math.min(area.scrollHeight, 120);
            area.style.height = height + "px";
            area.style.borderRadius = height <= 38 ? "30px" : "15px";
            area.style.overflowY = area.scrollHeight > 120 ? "auto" : "hidden";
        }
    }, [input]);

    async function sendMessage(e) {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const question = input.trim();
        const userMessage = {
            id: `${Date.now()}-user`,
            text: question,
            sender: "user"
        };
        const assistantId = `${Date.now()}-assistant`;
        const updatedMessages = [...messages, userMessage];

        setMessages([
            ...updatedMessages,
            { id: assistantId, text: "", sender: "assistant", sources: [], status: "thinking" }
        ]);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch("/chat/api", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: updatedMessages })
            });

            if (!response.ok) {
                let errorMessage = "حدث خطأ في الاتصال.";
                try {
                    const data = await response.json();
                    errorMessage = data.error || errorMessage;
                } catch {}
                throw new Error(errorMessage);
            }

            if (!response.body) {
                throw new Error("المتصفح لم يتمكن من استقبال البث.");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            let streamError = "";

            const handleLine = (line) => {
                if (!line.trim()) return;
                let event;
                try {
                    event = JSON.parse(line);
                } catch {
                    return;
                }

                if (event.type === "reset") {
                    setMessages((previous) => previous.map((message) =>
                        message.id === assistantId
                            ? { ...message, text: "", sources: [], status: "thinking" }
                            : message
                    ));
                }

                if (event.type === "text" && event.text) {
                    setMessages((previous) => previous.map((message) =>
                        message.id === assistantId
                            ? { ...message, text: message.text + event.text, status: "writing" }
                            : message
                    ));
                }

                if (event.type === "sources" && Array.isArray(event.sources)) {
                    setMessages((previous) => previous.map((message) =>
                        message.id === assistantId
                            ? { ...message, sources: event.sources }
                            : message
                    ));
                }

                if (event.type === "status" && event.status === "search_unavailable") {
                    setMessages((previous) => previous.map((message) =>
                        message.id === assistantId
                            ? { ...message, searchUnavailable: true }
                            : message
                    ));
                }

                if (event.type === "error") {
                    streamError = event.message || "حدث خطأ أثناء إنشاء الإجابة.";
                }
            };

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";
                lines.forEach(handleLine);
            }

            buffer += decoder.decode();
            if (buffer.trim()) handleLine(buffer);

            if (streamError) {
                setMessages((previous) => previous.map((message) =>
                    message.id === assistantId && !message.text
                        ? { ...message, text: streamError, status: "error" }
                        : message
                ));
            }
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages((previous) => previous.map((message) =>
                message.id === assistantId
                    ? { ...message, text: error.message || "تعذر الاتصال بالخادم", status: "error" }
                    : message
            ));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div className="chat">
                <h3>API Chatbot</h3>
                <div className="syr">
                    <span>AI Syrian Electronic</span>
                    <img src="./photo.png" alt="AI Syrian Electronic" />
                </div>
            </div>

            <div className="gpt">
                {messages.map((message) => (
                    <div key={message.id} className={`message ${message.sender}`}>
                        {message.text ? renderText(message.text) : (
                            <div className="typing-status" dir="rtl">
                                {message.searchUnavailable ? "تعذر البحث المباشر، يحاول الإجابة دون بحث..." : "جار الكتابة"}
                                <span className="typing-dots"><i></i><i></i><i></i></span>
                            </div>
                        )}

                        {message.sources?.length > 0 && (
                            <div className="sources" dir="rtl">
                                <div className="sources-title">المصادر</div>
                                {message.sources.map((source, index) => (
                                    <a
                                        key={`${source.url}-${index}`}
                                        href={source.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {source.title || source.url}
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
                <div ref={chatEnd}></div>
            </div>

            <form className="write" onSubmit={sendMessage}>
                <textarea
                    ref={textArea}
                    dir={hasArabic(input) ? "rtl" : "ltr"}
                    placeholder="Write your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={loading}
                    rows={1}
                />
                <button type="submit" disabled={loading || !input.trim()}>
                    {loading ? "..." : "Send"}
                </button>
            </form>
        </div>
    );
}
