"use client";

import { useState, useRef, useEffect } from "react";
import "./chat.css";

export default function Chat() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const chatEnd = useRef(null);
    const textArea = useRef(null);

    useEffect(() => {
        chatEnd.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    useEffect(() => {
        if (textArea.current) {
            const area = textArea.current;

            area.style.height = "auto";

            const height = Math.min(area.scrollHeight, 120);

            area.style.height = height + "px";

            area.style.borderRadius = height <= 38 ? "30px" : "15px";

            area.style.overflowY =
                area.scrollHeight > 120 ? "auto" : "hidden";
        }
    }, [input]);

    async function sendMessage(e) {
        e.preventDefault();

        if (!input.trim() || loading) return;

        const question = input.trim();

        const updatedMessages = [
            ...messages,
            { text: question, sender: "user" }
        ];

        setMessages(updatedMessages);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch("/chat/api", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: updatedMessages
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "حدث خطأ في الاتصال");
            }

            setMessages((prev) => [
                ...prev,
                {
                    text: data.answer,
                    sender: "assistant"
                }
            ]);

        } catch (error) {
            console.error("Chat Error:", error);

            setMessages((prev) => [
                ...prev,
                {
                    text: "تعذر الاتصال بالذكاء الاصطناعي. حاول مجدداً.",
                    sender: "assistant"
                }
            ]);

        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div className="chat">
                <h3>API Chatbot</h3>

                <div className="syr">
                    <span> AI Syrian Electronic</span>
                    <img src="./photo.png" />
                </div>
            </div>

            <div className="gpt">
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`message ${message.sender}`}
                    >
                        {message.text}
                    </div>
                ))}

                {loading && (
                    <div className="message assistant">
                        ....يكتب
                    </div>
                )}

                <div ref={chatEnd}></div>
            </div>

            <form className="write" onSubmit={sendMessage}>
                <textarea
                    ref={textArea}
                    placeholder="Write your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={loading}
                    rows={1}
                />

                <button type="submit" disabled={loading}>
                    Send
                </button>
            </form>
        </div>
    );
}