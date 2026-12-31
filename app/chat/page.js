// "use client";

// import { useState, useRef, useEffect } from "react";
// import "./chat.css";

// const hasArabic = (text) => /[\u0600-\u06FF]/.test(text);

// // كل سطر إلو اتجاهو: العربي من اليمين، والإنكليزي والكود من اليسار
// function renderText(text) {
//     let inCode = false;
//     return text.split("\n").map((line, i) => {
//         if (line.trim().startsWith("`")) {
//             inCode = !inCode;
//             return null;
//         }
//         return (
//             <div key={i} className="line" dir={!inCode && hasArabic(line) ? "rtl" : "ltr"}>
//                 {line || "\u00A0"}
//             </div>
//         );
//     });
// }

// export default function Chat() {
//     const [input, setInput] = useState("");
//     const [messages, setMessages] = useState([]);
//     const [loading, setLoading] = useState(false);

//     const chatEnd = useRef(null);
//     const textArea = useRef(null);

//     useEffect(() => {
//         chatEnd.current?.scrollIntoView({
//             behavior: "smooth"
//         });
//     }, [messages]);

//     useEffect(() => {
//         if (textArea.current) {
//             const area = textArea.current;

//             area.style.height = "auto";

//             // منضيف سماكة الإطار حتى ما ينقص السطر من تحت
//             const full = area.scrollHeight + area.offsetHeight - area.clientHeight;

//             area.style.height = Math.min(full, 120) + "px";
//             area.style.overflowY = full > 120 ? "auto" : "hidden";
//         }
//     }, [input]);

//     // فاضي أو عربي: من اليمين. إنكليزي بس: من اليسار
//     const inputDir = !hasArabic(input) && /[A-Za-z]/.test(input) ? "ltr" : "rtl";

//     // على الكمبيوتر: Enter بيبعت و Shift+Enter سطر جديد
//     function handleKeyDown(e) {
//         const hasMouse = window.matchMedia("(pointer: fine)").matches;

//         if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && hasMouse) {
//             e.preventDefault();
//             e.currentTarget.form.requestSubmit();
//         }
//     }

//     async function sendMessage(e) {
//         e.preventDefault();

//         if (!input.trim() || loading) return;

//         const question = input.trim();

//         const updatedMessages = [
//             ...messages,
//             { text: question, sender: "user" }
//         ];

//         setMessages(updatedMessages);
//         setInput("");
//         setLoading(true);

//         try {
//             const response = await fetch("/chat/api", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json"
//                 },
//                 body: JSON.stringify({
//                     messages: updatedMessages
//                 })
//             });

//             const data = await response.json();

//             if (!response.ok) {
//                 throw new Error(data.error || "حدث خطأ في الاتصال");
//             }

//             setMessages((prev) => [
//                 ...prev,
//                 {
//                     text: data.answer,
//                     sender: "assistant"
//                 }
//             ]);

//         } catch (error) {
//             console.error("Chat Error:", error);

//             setMessages((prev) => [
//                 ...prev,
//                 {
//                     text: error.message || "تعذر الاتصال بالخادم",
//                     sender: "assistant"
//                 }
//             ]);

//         } finally {
//             setLoading(false);
//         }
//     }

//     return (
//         <div>
//             <div className="chat">

//                 <div className="syr">
//                     <span> AI Syrian Electronic</span>
//                     <img src="./photo.png" />
//                 </div>
//             </div>

//             <div className="gpt">
//                 {messages.map((message, index) => (
//                     <div
//                         key={index}
//                         className={`message ${message.sender}`}
//                     >
//                         {renderText(message.text)}
//                     </div>
//                 ))}

//                 {loading && (
//                     <div className="message assistant" dir="rtl">
//                        جار الكتابة ...
//                     </div>
//                 )}
//                 <div ref={chatEnd}></div>
//             </div>

//             <form className="write" onSubmit={sendMessage}>
//                 <textarea
//                     ref={textArea}
//                     dir={inputDir}
//                     placeholder="اكتب سؤالك هنا..."
//                     value={input}
//                     onChange={(e) => setInput(e.target.value)}
//                     onKeyDown={handleKeyDown}
//                     rows={1}
//                 />

//                 <button type="submit" disabled={loading}>
//                     Send
//                 </button>
//             </form>
//         </div>
//     );
// }

"use client";

import { useState, useRef, useEffect } from "react";
import "./chat.css";

const hasArabic = (text) => /[\u0600-\u06FF]/.test(text);

// كل سطر إلو اتجاهو: العربي من اليمين، والإنكليزي والكود من اليسار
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

// أقصى حجم للملف الواحد
const MAX_SIZE = 3 * 1024 * 1024;

const toBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
});

// منصغّر الصورة حتى تنبعت بسرعة
async function shrinkImage(file) {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
}

async function readAttachment(file) {
    if (file.type.startsWith("image/")) {
        return { name: file.name, type: "image/jpeg", data: await shrinkImage(file) };
    }

    if (file.size > MAX_SIZE) throw new Error("الملف أكبر من 3 ميغا");

    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    const isText = /\.(txt|md|csv|json|js|jsx|ts|css|html|py|java|c|cpp|php|sql)$/i.test(file.name);

    if (!isPdf && !isText) throw new Error("بس PDF أو ملفات نصية وكود (مو Word ولا zip)");

    return { name: file.name, type: isPdf ? "application/pdf" : "text/plain", data: await toBase64(file) };
}

export default function Chat() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [files, setFiles] = useState([]);
    const [menuOpen, setMenuOpen] = useState(false);

    const photosInput = useRef(null);
    const cameraInput = useRef(null);
    const filesInput = useRef(null);

    const chatEnd = useRef(null);
    const textArea = useRef(null);

    useEffect(() => {
        chatEnd.current?.scrollIntoView({
            behavior: "auto"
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

    async function addFiles(e) {
        const picked = Array.from(e.target.files);
        e.target.value = "";

        let next = files;

        for (const file of picked) {
            try {
                const item = await readAttachment(file);
                const total = next.reduce((sum, f) => sum + f.data.length, item.data.length);

                if (next.length >= 4 || total > 4.5 * 1024 * 1024) {
                    throw new Error("كتير: أقصى شي 4 مرفقات وحجم إجمالي صغير");
                }
                next = [...next, item];
            } catch (error) {
                alert(error.message);
            }
        }

        setFiles(next);
    }

    function openPicker(ref) {
        setMenuOpen(false);
        ref.current.click();
    }

    async function sendMessage(e) {
        e.preventDefault();

        if ((!input.trim() && !files.length) || loading) return;

        const question = input.trim();

        const updatedMessages = [
            ...messages,
            { text: question, sender: "user", files }
        ];

        setMessages(updatedMessages);
        setInput("");
        setFiles([]);
        setMenuOpen(false);
        setLoading(true);

        // منبعت ملفات آخر رسالة فيها ملفات بس، حتى ما يتقل الطلب
        const lastWithFiles = updatedMessages.findLastIndex((m) => m.files?.length);
        const payload = updatedMessages.map((m, i) =>
            i === lastWithFiles ? m : { text: m.text, sender: m.sender }
        );

        try {
            const response = await fetch("/chat/api", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: payload
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "حدث خطأ في الاتصال");
            }

            const images = JSON.parse(decodeURIComponent(response.headers.get("X-Images") || "%5B%5D"));
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let answer = "";

            const show = (extra) => setMessages([
                ...updatedMessages,
                { text: answer, sender: "assistant", ...extra }
            ]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                // منعرض كلمة كلمة
                const words = decoder.decode(value, { stream: true }).match(/\S+\s*|\s+/g) || [];

                for (const word of words) {
                    answer += word;
                    show();
                    await new Promise((resolve) => setTimeout(resolve, 35));
                }
            }

            show({ images });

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
                        {message.files?.map((file, i) =>
                            file.type.startsWith("image/") ? (
                                <img key={i} className="att" alt={file.name} src={`data:${file.type};base64,${file.data}`} />
                            ) : (
                                <div key={i} className="line">📄 {file.name}</div>
                            )
                        )}
                        {message.text && renderText(message.text)}
                        {message.images?.map((url) => (
                            <a key={url} href={url} target="_blank" rel="noreferrer">
                                <img className="att" src={url} alt="" referrerPolicy="no-referrer"
                                    onError={(e) => { e.currentTarget.style.display = "none"; }} />
                            </a>
                        ))}
                    </div>
                ))}

                {loading && messages[messages.length - 1]?.sender === "user" && (
                    <div className="message assistant" dir="rtl">
                        يكتب....
                    </div>
                )}

                <div ref={chatEnd}></div>
            </div>

            <form className="write" onSubmit={sendMessage}>
                {files.length > 0 && (
                    <div className="previews">
                        {files.map((file, i) => (
                            <button key={i} type="button" className="chip"
                                onClick={() => setFiles(files.filter((_, n) => n !== i))}>
                                {file.name} ✕
                            </button>
                        ))}
                    </div>
                )}

                {menuOpen && (
                    <div className="menu" dir="rtl">
                        <button type="button" onClick={() => openPicker(photosInput)}>🖼️ الصور</button>
                        <button type="button" onClick={() => openPicker(cameraInput)}>📷 الكاميرا</button>
                        <button type="button" onClick={() => openPicker(filesInput)}>📁 الملفات</button>
                    </div>
                )}

                <input ref={photosInput} type="file" accept="image/*" multiple hidden onChange={addFiles} />
                <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={addFiles} />
                <input ref={filesInput} type="file" multiple hidden onChange={addFiles}
                    accept=".pdf,.txt,.md,.csv,.json,.js,.jsx,.ts,.css,.html,.py,.java,.c,.cpp,.php,.sql" />

                <button type="button" className="plus" aria-label="إرفاق" onClick={() => setMenuOpen(!menuOpen)}>
                    +
                </button>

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