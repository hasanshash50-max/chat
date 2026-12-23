"use client";

import { useState, useRef, useEffect } from "react";
import "./chat.css";

export default function Chat() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const chatEnd = useRef(null);

    useEffect(() => {
        chatEnd.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    async function sendMessage(e) {
        e.preventDefault();

        if (!input.trim() || loading) return;

        const question = input.trim();

        setMessages((prev) => [
            ...prev,
            { text: question, sender: "user" }
        ]);

        setInput("");
        setLoading(true);

        try {
            const language = /[\u0600-\u06FF]/.test(question)
                ? "ar"
                : "en";

            const url = new URL(
                `https://${language}.wikipedia.org/w/api.php`
            );

            url.search = new URLSearchParams({
                action: "query",
                list: "search",
                srsearch: question,
                srlimit: "3",
                format: "json",
                origin: "*"
            }).toString();

            const response = await fetch(url.toString());

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }

            const data = await response.json();

            const results = data.query?.search || [];

            if (results.length === 0) {
                setMessages((prev) => [
                    ...prev,
                    {
                        text: "لم أجد نتائج لهذا البحث. جرّب كلمات أخرى.",
                        sender: "assistant"
                    }
                ]);
            } else {
                setMessages((prev) => [
                    ...prev,
                    {
                        text: "وجدت لك هذه النتائج:",
                        sender: "assistant",
                        results: results.map((item) => ({
                            title: item.title,
                            extract: item.snippet.replace(
                                /<[^>]*>/g,
                                ""
                            ),
                            link: `https://${language}.wikipedia.org/wiki/${encodeURIComponent(
                                item.title.replace(/ /g, "_")
                            )}`
                        }))
                    }
                ]);
            }

        } catch (error) {
            console.error("Search error:", error);

            setMessages((prev) => [
                ...prev,
                {
                    text: "تعذر الاتصال بخدمة البحث. تحقق من اتصال الإنترنت وحاول مجدداً.",
                    sender: "assistant"
                }
            ]);

        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <div className="chat"><h3>API Chatbot</h3>
                <div className="syr">
                    <span> AI Syrian Electronic</span>
                    <img src="./photo.png"></img>
                </div>
            </div>

            <div className="gpt">
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`message ${message.sender}`}
                    >
                        {message.text}

                        {message.results?.map((result, i) => (
                            <div className="result" key={i}>
                                <h3>{result.title}</h3>

                                <p>{result.extract}</p>

                                <a
                                    href={result.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    اقرأ المزيد
                                </a>
                            </div>
                        ))}
                    </div>
                ))}
                {loading && (
                    <div className="message assistant">
                      ...  انتظر لحظة 
                    </div>
                )}

                <div ref={chatEnd}></div>
            </div>

            <form className="write" onSubmit={sendMessage}>
                <input
                    type="text"
                    placeholder="Write your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />

                <button type="submit" disabled={loading}>
                    Send
                </button>
            </form>
        </div>
    );
}