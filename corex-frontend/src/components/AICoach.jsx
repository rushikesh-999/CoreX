import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";

export default function AICoach() {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            role: "ai",
            text: "Hi there! I'm your CoreX AI Coach ✨. Ask me anything about your diet, workouts, or how to reach your fitness goals faster!",
        },
    ]);

    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = {
            id: Date.now(),
            role: "user",
            text: input,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsTyping(true);

        try {
            const res = await api.post("/ai/chat", { prompt: userMessage.text });

            const aiResponse = {
                id: Date.now() + 1,
                role: "ai",
                text: res.data.message,
            };

            setMessages((prev) => [...prev, aiResponse]);
        } catch (err) {
            console.error("Failed to fetch AI response:", err);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    role: "ai",
                    text: "I'm sorry, I'm having trouble connecting to the network right now. Please try again later.",
                },
            ]);
        } finally {
            setIsTyping(false);
        }
    };

    // Hide the AI coach on the Welcome, Login, Register, and Onboarding pages
    if (
        location.pathname === "/" ||
        location.pathname === "/login" ||
        location.pathname === "/register" ||
        location.pathname.startsWith("/onboarding")
    ) {
        return null;
    }

    return (
        <>
            {/* FLOATING TRIGGER BUTTON */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-24 right-4 lg:bottom-10 lg:right-10 w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-3xl shadow-lg shadow-emerald-200/60 z-50 transition-all duration-300 transform hover:scale-110 active:scale-95 ${isOpen ? "rotate-45 scale-90" : "animate-bounce-subtle"
                    }`}
            >
                <span className="text-white drop-shadow-md">{isOpen ? "×" : "✨"}</span>
            </button>

            {/* CHAT PANEL */}
            <div
                className={`fixed bottom-[110px] lg:bottom-28 right-4 lg:right-10 w-[90vw] max-w-sm h-[600px] max-h-[80vh] bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white/50 z-40 flex flex-col transition-all duration-500 origin-bottom-right ${isOpen
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-50 translate-y-20 pointer-events-none"
                    }`}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-5 rounded-t-3xl flex items-center gap-4 relative overflow-hidden shrink-0">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-xl shadow-inner backdrop-blur-sm border border-white/30 z-10">
                        🤖
                    </div>
                    <div className="z-10">
                        <h3 className="text-white font-bold text-lg leading-tight">CoreX AI Coach</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse"></span>
                            <span className="text-emerald-50 text-xs font-medium uppercase tracking-wider">Online</span>
                        </div>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar bg-gray-50/50">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in-up`}
                        >
                            {msg.role === "ai" && (
                                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1">
                                    ✨
                                </div>
                            )}
                            <div
                                className={`max-w-[80%] p-4 rounded-2xl leading-relaxed text-sm ${msg.role === "user"
                                    ? "bg-emerald-600 text-white rounded-br-sm shadow-sm"
                                    : "bg-white text-gray-700 rounded-tl-sm shadow-sm border border-gray-100"
                                    }`}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex justify-start animate-fade-in">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1">
                                ✨
                            </div>
                            <div className="bg-white px-4 py-4 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 flex gap-1 items-center">
                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white rounded-b-3xl border-t border-gray-100 shrink-0">
                    <form onSubmit={handleSend} className="relative flex items-center">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your diet & macros..."
                            className="w-full bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-2xl pl-5 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-gray-400"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim()}
                            className="absolute right-2 bg-emerald-600 text-white p-2.5 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:hover:bg-emerald-600 flex items-center justify-center"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transform -rotate-45" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
