"use client";

import { useState, useRef, useEffect } from "react";
import "./chat.css";

const hasArabic = (text) => /[\u0600-\u06FF]/.test(text);

// كل سطر إلو اتجاهو: العربي من اليمين، والإنكليزي والكود من اليسار
function renderText(text) {
    let inCode = false;
    return text.split("\n").map((line, i) => {
        if (line.trim().startsWith("`")) {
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
        chatEnd.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    useEffect(() => {
        if (textArea.current) {
            const area = textArea.current;

            area.style.height = "auto";

            // منضيف سماكة الإطار حتى ما ينقص السطر من تحت
            const full = area.scrollHeight + area.offsetHeight - area.clientHeight;

            area.style.height = Math.min(full, 120) + "px";
            area.style.overflowY = full > 120 ? "auto" : "hidden";
        }
    }, [input]);

    // فاضي أو عربي: من اليمين. إنكليزي بس: من اليسار
    const inputDir = !hasArabic(input) && /[A-Za-z]/.test(input) ? "ltr" : "rtl";

    // على الكمبيوتر: Enter بيبعت و Shift+Enter سطر جديد
    function handleKeyDown(e) {
        const hasMouse = window.matchMedia("(pointer: fine)").matches;

        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && hasMouse) {
            e.preventDefault();
            e.currentTarget.form.requestSubmit();
        }
    }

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
                    text: error.message || "تعذر الاتصال بالخادم",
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
                        {renderText(message.text)}
                    </div>
                ))}

                {loading && (
                    <div className="message assistant" dir="rtl">
                       جار الكتابة ...
                    </div>
                )}
                <div ref={chatEnd}></div>
            </div>

            <form className="write" onSubmit={sendMessage}>
                <textarea
                    ref={textArea}
                    dir={inputDir}
                    placeholder="اكتب سؤالك هنا..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                />

                <button type="submit" disabled={loading}>
                    Send
                </button>
            </form>
        </div>
    );
}