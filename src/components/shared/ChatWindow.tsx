"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Mic, Trash2, Image, CheckCheck } from "lucide-react"
import { SendButton } from "@/components/motion/send-button"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { cn } from "@/lib/utils"
import { toast } from "react-hot-toast"

const formatTime = (timeStr) => {
  if (!timeStr) return ""
  const d = new Date(timeStr)
  if (isNaN(d.getTime())) return ""
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
}

export function ChatWindow({
  messages,
  onSendMessage,
  onDeleteMessage,
  onTyping,
  title,
  subtitle,
  isTyping = false,
  typingText = "typing...",
  headerLeft,
  headerRight,
  emptyState,
  placeholder = "Type a message...",
  disabled = false,
  variant = "chat",
  footerNote,
}: {
  messages: any[];
  onSendMessage: (content: string, imageFile?: File | null) => void | Promise<void>;
  onDeleteMessage?: (id: any) => void | Promise<void>;
  onTyping?: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  isTyping?: boolean;
  typingText?: string;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  emptyState?: React.ReactNode;
  placeholder?: string;
  disabled?: boolean;
  variant?: "chat" | "assistant";
  footerNote?: string;
}) {
  const [input, setInput] = useState("")
  const [isListening, setIsListening] = useState(false)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)
  const inputRef = useRef(null)
  const fileInputRef = useRef(null) // Ref for hidden image file input

  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  // Voice dictation logic
  const toggleListening = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice recognition is not supported in this browser.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      // Set continuous to false to ensure better compatibility across browsers
      // and prevent it from hanging if the user stops speaking.
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      // Capture the current input right before starting
      let baseInput = input.trim();

      recognition.onstart = () => {
        console.log("Mic started");
        setIsListening(true);
        toast.success("Listening... Speak now", { id: 'voice-mic' });
        setTimeout(() => {
          if (inputRef.current) inputRef.current.focus();
        }, 10);
      };

      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }

        // Build the new input
        const newText = baseInput
          ? baseInput + " " + currentTranscript.trimStart()
          : currentTranscript;

        setInput(newText);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          toast.error("Microphone access denied. Please allow mic access.", { id: 'voice-mic' });
        } else if (event.error !== 'no-speech') {
          toast.error(`Voice error: ${event.error}`, { id: 'voice-mic' });
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        console.log("Mic ended");
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Error starting speech recognition:", err);
      setIsListening(false);
      toast.error("Failed to start voice typing.", { id: 'voice-mic' });
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) { }
      }
    };
  }, []);

  const messagesContainerRef = useRef(null)

  const scrollToBottom = (behavior = "smooth") => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: behavior
      })
    }
  }

  useEffect(() => {
    scrollToBottom("smooth")
  }, [messages?.length, isTyping])

  const triggerSend = async () => {
    if (disabled) return false
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null; // Prevent delayed updates
        recognitionRef.current.stop();
      } catch (err) { }
      setIsListening(false);
    }
    const trimmed = input.trim()
    if (!trimmed && !selectedImage) return false
    const imgToSend = selectedImage
    setInput("")
    setSelectedImage(null)
    setImagePreview(null)
    try {
      const res: unknown = await onSendMessage(trimmed, imgToSend)
      if (res === false) return false
      return true
    } catch {
      return false
    }
  }

  const handleSend = (e) => {
    e.preventDefault()
    void triggerSend()
  }

  const isAssistant = variant === "assistant";

  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minWidth: 0,
        height: "100%",
        bgcolor: "#FFFFFF",
        borderRadius: isAssistant ? { xs: "16px", md: "20px" } : "16px",
        border: isAssistant ? "1px solid #E6EEF8" : "1px solid #DCE7F5",
        boxShadow: isAssistant ? "0 4px 24px -12px rgba(11, 29, 58, 0.08)" : "none",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        spacing={1.5}
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          px: isAssistant ? { xs: 1.75, sm: 2.5 } : 2.5,
          py: isAssistant ? { xs: 1.25, sm: 1.5 } : 1.75,
          borderBottom: isAssistant ? "1px solid #F1F5F9" : "1px solid #EEF3FA",
          bgcolor: "#FFFFFF",
          flexShrink: 0,
        }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", minWidth: 0 }}>
          {headerLeft}
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="h2"
              noWrap
              sx={{
                fontFamily: "var(--font-display), sans-serif",
                fontSize: isAssistant ? { xs: "15px", sm: "16px" } : "16px",
                fontWeight: 600,
                color: "#0b1d3a",
                lineHeight: 1.25,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography noWrap sx={{ fontSize: "12.5px", color: "#5B6B8A", mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
          {headerRight}
        </Stack>
      </Stack>

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className={cn(
          "flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-250 scrollbar-track-transparent overscroll-contain",
          isAssistant ? "bg-white" : "bg-[#F8FAFF]",
          emptyState && messages.length === 0 && !isTyping
            ? "flex flex-col items-center p-4 sm:p-8"
            : isAssistant
              ? "px-3 sm:px-6 py-5"
              : "p-5 space-y-3"
        )}
      >
        {emptyState && messages.length === 0 && !isTyping ? (
          <div className="my-auto w-full min-w-0 flex flex-col items-center">{emptyState}</div>
        ) : (
          <div className={cn(isAssistant ? "max-w-3xl mx-auto w-full space-y-6" : "space-y-3")}>
          {messages.map((msg, index) => {
          const isOwn = msg.sender === "user";
          if (isAssistant) {
            return (
              <div
                key={index}
                className={cn(
                  "flex gap-3 group",
                  isOwn ? "justify-end" : "justify-start items-start"
                )}
              >
                {!isOwn && (
                  <div className="h-7 w-7 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <img src="/logo-icon.png" alt="MediAI" className="h-4 w-4 object-contain" />
                  </div>
                )}
                <div
                  className={cn(
                    "text-[14.5px] sm:text-[15px] leading-[1.65] flex flex-col gap-1.5",
                    isOwn
                      ? "bg-[#F4F6FB] text-[#0B1D3A] rounded-3xl px-4 py-2.5 max-w-[85%] sm:max-w-[72%]"
                      : "text-[#0B1D3A] flex-1 min-w-0 py-0.5"
                  )}
                >
                  {msg.imageUrl && (
                    <div className="mb-1 rounded-xl overflow-hidden border border-black/10">
                      <img src={msg.imageUrl} alt="Attached" className="w-full sm:max-w-[260px] h-auto max-h-[260px] object-cover" />
                    </div>
                  )}
                  <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                  {msg.options && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.options.map((opt, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onSendMessage(opt)}
                          disabled={disabled}
                          className="px-3.5 py-1.5 text-xs font-medium rounded-full bg-[#F8FAFF] text-[#0b1d3a] border border-[#DCE7F5] hover:border-[#2855FF] hover:text-[#2855FF] hover:bg-[#EAF1FF] transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          }
          return (
            <div
              key={index}
              className={cn(
                "flex items-end gap-1.5 group",
                isOwn ? "justify-end" : "justify-start"
              )}
            >
              {/* Delete button on the LEFT for own messages */}
              {onDeleteMessage && isOwn && (
                <button
                  onClick={() => onDeleteMessage(index)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 h-6 w-6 rounded-full bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-400 hover:text-red-600"
                  title="Delete message"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
              <div
                className={cn(
                  "rounded-2xl px-4 py-3 text-[13.5px] flex flex-col gap-1 max-w-[78%] sm:max-w-[70%]",
                  isOwn
                    ? "bg-[#2855FF] text-white rounded-tr-xs"
                    : "bg-white border border-[#DCE7F5] text-[#0b1d3a] rounded-tl-xs"
                )}
              >
                {msg.imageUrl && (
                  <div className="mb-1 rounded-lg overflow-hidden border border-black/10">
                    <img src={msg.imageUrl} alt="Attached" className="w-full sm:max-w-[240px] h-auto max-h-[240px] object-cover" />
                  </div>
                )}
                <div className="leading-relaxed break-words">{msg.content}</div>
                <div className="flex items-center justify-end gap-1 self-end mt-0.5 select-none">
                  {msg.timestamp && (
                    <span
                      className={cn(
                        "text-[9px] leading-none font-medium tracking-wide",
                        isOwn ? "text-blue-100/90" : "text-slate-400"
                      )}
                    >
                      {formatTime(msg.timestamp)}
                    </span>
                  )}
                  {isOwn && (
                    <CheckCheck
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 stroke-[2.5]",
                        msg.status === "seen"
                          ? "text-sky-300 fill-sky-300/20"
                          : "text-blue-200/80"
                      )}
                      aria-label={msg.status === "seen" ? "Seen" : "Delivered"}
                    />
                  )}
                </div>
                {msg.options && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.options.map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => onSendMessage(opt)}
                        disabled={disabled}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F4F8FF] text-[#0b1d3a] border border-[#DCE7F5] hover:border-[#2855FF] hover:text-[#2855FF] hover:bg-[#EAF1FF] transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Delete button on the RIGHT for other's messages */}
              {onDeleteMessage && !isOwn && (
                <button
                  onClick={() => onDeleteMessage(index)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 h-6 w-6 rounded-full bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-400 hover:text-red-600"
                  title="Delete message"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
          </div>
        )}
        {isTyping && (
          <div className={cn("animate-in fade-in duration-200", isAssistant ? "max-w-3xl mx-auto w-full mt-5 flex items-center gap-3" : "flex max-w-[85%] mr-auto justify-start")}>
            {isAssistant && (
              <div className="h-7 w-7 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 shadow-2xs">
                <img src="/logo-icon.png" alt="MediAI" className="h-4 w-4 object-contain" />
              </div>
            )}
            <div className={cn(isAssistant ? "flex items-center gap-2 py-1" : "rounded-2xl px-4 py-2.5 bg-white border border-slate-200 rounded-tl-none shadow-sm flex items-center gap-2")}>
              <span className="text-xs font-semibold text-blue-700">{typingText}</span>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <Box
        sx={{
          px: isAssistant ? { xs: 1.5, sm: 3 } : 2,
          pb: isAssistant ? { xs: 1.5, sm: 2 } : 2,
          pt: isAssistant ? 1 : 2,
          bgcolor: "#FFFFFF",
          borderTop: isAssistant ? "none" : "1px solid #EEF3FA",
          flexShrink: 0,
        }}
      >
        <div className={cn(isAssistant ? "max-w-3xl mx-auto w-full" : "")}>
        {imagePreview && (
          <div className="mb-2.5 relative inline-block">
            <div className="rounded-xl overflow-hidden border border-[#DCE7F5] bg-[#F8FAFF] relative">
              <img src={imagePreview} alt="Preview" className="h-20 w-auto object-contain" />
              <button
                type="button"
                onClick={() => {
                  setSelectedImage(null)
                  setImagePreview(null)
                  if (fileInputRef.current) fileInputRef.current.value = ""
                }}
                className="absolute top-1 right-1 bg-white/90 hover:bg-red-100 hover:text-red-600 text-slate-600 p-1 rounded-full transition-colors cursor-pointer"
                title="Remove image"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
        <form
          onSubmit={handleSend}
          className={cn(
            "flex items-center gap-2 transition-all duration-200",
            isAssistant
              ? "rounded-[26px] border border-[#DCE7F5] bg-[#F8FAFF] px-2.5 sm:px-3 py-1.5 sm:py-2 focus-within:bg-white focus-within:border-[#2855FF]/50 focus-within:shadow-[0_8px_28px_-8px_rgba(11,29,58,0.12)]"
              : "rounded-2xl border border-[#DCE7F5] bg-white px-2.5 py-2 shadow-[0_6px_20px_-8px_rgba(11,29,58,0.1)] focus-within:border-[#2855FF] focus-within:shadow-[0_8px_24px_-8px_rgba(40,85,255,0.22)]"
          )}
        >
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setSelectedImage(file);
              const reader = new FileReader();
              reader.onload = () => {
                setImagePreview(reader.result);
              };
              reader.readAsDataURL(file);
            }}
          />
          <Tooltip title="Attach image">
            <span>
              <IconButton
                type="button"
                size="small"
                disabled={disabled}
                aria-label="Attach image"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  bgcolor: selectedImage ? "#2855FF" : "#EEF4FF",
                  color: selectedImage ? "#FFFFFF" : "#2855FF",
                  border: "1px solid",
                  borderColor: selectedImage ? "#2855FF" : "#D4E2FF",
                  boxShadow: "0 2px 6px -2px rgba(40, 85, 255, 0.16)",
                  transition: "all 180ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                  "&:hover": {
                    bgcolor: "#2855FF",
                    color: "#FFFFFF",
                    borderColor: "#2855FF",
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 14px -4px rgba(40, 85, 255, 0.38)",
                  },
                  "&:active": { transform: "scale(0.95)" },
                  "&.Mui-disabled": {
                    bgcolor: "#F1F5F9",
                    color: "#94A3B8",
                    borderColor: "#E2E8F0",
                    boxShadow: "none",
                  },
                }}
              >
                <Image className="h-4 w-4" strokeWidth={2} />
              </IconButton>
            </span>
          </Tooltip>

          <input
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (onTyping) onTyping();
            }}
            placeholder={disabled ? "Consultation is inactive or doctor is away" : placeholder}
            disabled={disabled}
            className="flex-1 bg-transparent px-1.5 py-1.5 text-sm text-[#0b1d3a] placeholder:text-[#898D94] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            {isListening ? (
              <Tooltip title="Stop voice input">
                <button
                  type="button"
                  onClick={toggleListening}
                  aria-label="Stop voice input"
                  className="flex items-center gap-1.5 h-9 px-2.5 rounded-[10px] bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 text-xs font-medium shadow-xs transition-all cursor-pointer"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <Mic className="h-3.5 w-3.5" strokeWidth={2.2} />
                </button>
              </Tooltip>
            ) : (
              <Tooltip title="Voice input">
                <span>
                  <IconButton
                    type="button"
                    size="small"
                    disabled={disabled}
                    aria-label="Voice input"
                    onClick={toggleListening}
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "10px",
                      bgcolor: "#EEF4FF",
                      color: "#2855FF",
                      border: "1px solid #D4E2FF",
                      boxShadow: "0 2px 6px -2px rgba(40, 85, 255, 0.16)",
                      transition: "all 180ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                      "&:hover": {
                        bgcolor: "#2855FF",
                        color: "#FFFFFF",
                        borderColor: "#2855FF",
                        transform: "translateY(-1px)",
                        boxShadow: "0 6px 14px -4px rgba(40, 85, 255, 0.38)",
                      },
                      "&:active": { transform: "scale(0.95)" },
                      "&.Mui-disabled": {
                        bgcolor: "#F1F5F9",
                        color: "#94A3B8",
                        borderColor: "#E2E8F0",
                        boxShadow: "none",
                      },
                    }}
                  >
                    <Mic className="h-4 w-4" strokeWidth={2} />
                  </IconButton>
                </span>
              </Tooltip>
            )}

            {(input.trim() || selectedImage) && (
              <Tooltip title="Send message">
                <span>
                  <SendButton
                    iconOnly
                    onSend={triggerSend}
                    disabled={disabled}
                    aria-label="Send message"
                    className="h-9 w-9 rounded-[10px] shadow-[0_4px_12px_-3px_rgba(40,85,255,0.45)]"
                  />
                </span>
              </Tooltip>
            )}
          </div>
        </form>
        {footerNote && (
          <p className="mt-2 text-center text-[11px] text-[#898D94] leading-tight">
            {footerNote}
          </p>
        )}
        </div>
      </Box>
    </Paper>
  )
}
