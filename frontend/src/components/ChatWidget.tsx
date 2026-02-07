import { useState } from "react";
import { MessageCircle, X, Send, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; sender: "user" | "bot" }[]>([
    { text: "Hi! 👋 I can help you navigate the platform. Ask me anything about VyaparAI.", sender: "bot" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setMessages(prev => [...prev, { text: userMessage, sender: "user" }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();
      let botResponse = "Sorry, I couldn't understand that.";

      if (data.response) {
        botResponse = data.response;
      } else if (data.vendor) {
        // Handle structured responses (Trust Score, etc)
        botResponse = `Vendor: ${data.vendor}\nTrust Score: ${data.trust_score}\nRisk Level: ${data.risk_level}`;
        if (data.reasons && data.reasons.length > 0) {
          botResponse += `\nReasons: ${data.reasons.join(", ")}`;
        }
      } else if (Array.isArray(data)) {
        // Low trust vendors list
        botResponse = "Low Trust Vendors:\n" + data.map((v: any) => `- ${v.vendor} (${v.trust_score})`).join("\n");
      }

      setMessages(prev => [...prev, { text: botResponse, sender: "bot" }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { text: "Error connecting to AI service.", sender: "bot" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat card */}
      {isOpen && (
        <div className="w-80 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10 animate-in slide-in-from-bottom-4 fade-in duration-300 flex flex-col h-96">
          {/* Header */}
          <div className="flex items-center justify-between bg-primary px-4 py-3 shrink-0">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary-foreground" />
              <span className="text-sm font-semibold text-primary-foreground">
                AI Assistant
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-md p-1 text-primary-foreground/70 transition-colors hover:text-primary-foreground"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${msg.sender === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-accent text-accent-foreground rounded-bl-sm"
                    } whitespace-pre-wrap`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-accent text-accent-foreground rounded-xl px-3 py-2 text-xs">Typing...</div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-border px-3 py-3 shrink-0 bg-background">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Type a message..."
                className="h-9 text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
              />
              <Button size="icon" className="h-9 w-9 shrink-0" onClick={handleSend} disabled={loading}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
        aria-label="Open chat assistant"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
