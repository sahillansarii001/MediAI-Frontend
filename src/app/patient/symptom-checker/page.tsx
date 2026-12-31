"use client";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChatWindow } from "@/components/shared/ChatWindow";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Plus, AlertCircle, Stethoscope, Calendar, MessageSquare, History, Trash2, Sparkles, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Box from "@mui/material/Box";
import MuiButton from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import api from "@/lib/apiClient";
import { Modal } from "@/components/ui/modal";
import { formatDoctorName } from "@/lib/utils";

const STARTER_PROMPTS = ["I have a headache", "My stomach hurts", "I have a fever and cough"];

export default function SymptomChecker() {
  const prefersReducedMotion = useReducedMotion();
  const [messages, setMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState("");
  const [showChoiceButtons, setShowChoiceButtons] = useState(false);
  const [showDoctorCards, setShowDoctorCards] = useState(false);
  const [continueMode, setContinueMode] = useState(false);
  const [isFindingDoctors, setIsFindingDoctors] = useState(false);
  const [fetchedDoctors, setFetchedDoctors] = useState([]);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [uploadKey, setUploadKey] = useState(0);

  // Chat History States
  const [sessionId, setSessionId] = useState("");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    setSessionId(Date.now().toString());
    const savedHistory = localStorage.getItem("ai_symptom_sessions");
    if (savedHistory) {
      try {
        setChatHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse chat history");
      }
    }
  }, []);

  useEffect(() => {
    if (messages.some((m) => m.sender === "user") && sessionId) {
      setChatHistory(prev => {
        const existingSessionIndex = prev.findIndex(s => s.id === sessionId);
        const firstUserMessage = messages.find(m => m.sender === 'user')?.content || "Symptom check";
        const title = firstUserMessage.length > 40 ? firstUserMessage.substring(0, 40) + "..." : firstUserMessage;

        const updatedSession = {
          id: sessionId,
          title,
          date: new Date().toISOString(),
          messages,
          analysisData,
          showAnalysis,
          continueMode,
          showChoiceButtons
        };

        let newHistory;
        if (existingSessionIndex >= 0) {
          newHistory = [...prev];
          newHistory[existingSessionIndex] = updatedSession;
        } else {
          newHistory = [updatedSession, ...prev];
        }

        localStorage.setItem("ai_symptom_sessions", JSON.stringify(newHistory));
        return newHistory;
      });
    }
  }, [messages, analysisData, showAnalysis, continueMode, showChoiceButtons, sessionId]);

  const loadSession = (session) => {
    setMessages(session.messages);
    setAnalysisData(session.analysisData);
    setShowAnalysis(session.showAnalysis);
    setContinueMode(session.continueMode);
    setShowChoiceButtons(session.showChoiceButtons);
    setSessionId(session.id);
    setIsHistoryOpen(false);
  };

  const deleteSession = (id, e) => {
    e.stopPropagation();
    setChatHistory(prev => {
      const newHistory = prev.filter(s => s.id !== id);
      localStorage.setItem("ai_symptom_sessions", JSON.stringify(newHistory));
      return newHistory;
    });
    if (sessionId === id) {
      startNewChat();
    }
  };

  const handleConsultDoctor = async (buttonText = "I'd like to consult a doctor", forcedSpecialization = null) => {
    setShowChoiceButtons(false);
    setMessages(prev => [...prev, { sender: "user", content: buttonText }]);
    setIsFindingDoctors(true);
    try {
      const spec = forcedSpecialization || analysisData?.recommendedSpecialization || 'General Physician';
      const res = await api.get(`/doctors?specialization=${spec}`);
      if (res.data.success) {
        setFetchedDoctors(res.data.data);
        setShowDoctorCards(true);
        setMessages(prev => [...prev, { sender: "ai", content: `Great choice! Here are the recommended ${spec} doctors available on our platform. You can book an appointment or start a chat directly.` }]);
      } else {
        throw new Error(res.data.message || "Failed to fetch doctors");
      }
    } catch (err) {
      console.error("Fetch doctors error:", err);
      setMessages(prev => [...prev, { sender: "ai", content: "Sorry, I couldn't load the doctors right now. Please try again later." }]);
    } finally {
      setIsFindingDoctors(false);
    }
  };

  const handleSendMessage = async (content, imageFile) => {
    setError("");
    const lowerContent = content.toLowerCase();
    const triggerWords = ["consult", "doctor", "appointment", "find a doctor", "book"];
    // If they mention consulting or doctors after an assessment is ready
    const hasTriggerWord = (lowerContent.includes("consult") && lowerContent.includes("doctor")) || 
                           lowerContent.includes("book appointment") || 
                           lowerContent.includes("find a doctor");
    if (hasTriggerWord && analysisData?.recommendedSpecialization) {
      handleConsultDoctor(content);
      return;
    }

    setIsTyping(true);
    let imageUrl = uploadedImageUrl;

    // If a new image file was passed, upload it first
    if (imageFile) {
      const formData = new FormData();
      formData.append('image', imageFile);
      try {
        const uploadRes = await api.post(`/ai/upload-symptom-image`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        if (uploadRes.data.success) {
          imageUrl = uploadRes.data.data.url;
        } else {
          throw new Error("Upload failed");
        }
      } catch (err) {
        console.error("Upload Error:", err);
        setError("Image upload failed. Please try again.");
        setIsTyping(false);
        return;
      }
    }

    setUploadedImageUrl(null);
    setUploadKey(prev => prev + 1);

    // Build user message — show image preview bubble if image attached
    const userMsg = imageUrl
      ? { sender: "user", content, imageUrl }
      : { sender: "user", content };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    const previousMessages = messages.map(m => ({
      role: m.sender === 'ai' ? 'assistant' : 'user',
      content: m.content
    }));
    try {
      const res = await api.post('/ai/symptom-check', {
        symptoms: content,
        previousMessages,
        mode: continueMode ? 'continue_ai' : 'assess',
        ...(imageUrl ? { imageUrl } : {})
      });
      if (res.data.success && res.data.data) {
        const aiResponse = res.data.data;
        if (continueMode) {
          if (aiResponse.urgentDoctorNeeded) {
            const urgentMsg = aiResponse.emergencyWarning
              ? `⚠️ ${aiResponse.emergencyWarning}`
              : "⚠️ Based on your symptoms, I strongly recommend seeking urgent medical help immediately. Please do not delay medical care.";
            setMessages(prev => [...prev, { sender: "ai", content: urgentMsg }]);
            if (aiResponse.recommendedSpecialization) {
              setAnalysisData(prev => ({ ...prev, recommendedSpecialization: aiResponse.recommendedSpecialization }));
              handleConsultDoctor("I need urgent medical care", aiResponse.recommendedSpecialization);
            }
          } else {
            setMessages(prev => [...prev, { sender: "ai", content: aiResponse.followUpQuestion || "I'm here to help. Please feel free to ask any health-related questions." }]);
          }
          return;
        }
        const isAssessmentComplete = (aiResponse.isAssessmentReady === true || (!aiResponse.followUpQuestion && aiResponse.possibleCondition)) && (aiResponse.possibleCondition && aiResponse.riskLevel);

        if (!isAssessmentComplete && aiResponse.followUpQuestion) {
          setMessages(prev => [...prev, { sender: "ai", content: aiResponse.followUpQuestion }]);
        } else if (isAssessmentComplete) {
          setAnalysisData(aiResponse);
          setShowAnalysis(true);
          const choiceMsg = aiResponse.riskLevel === 'High' || aiResponse.riskLevel === 'Critical'
            ? `Based on your symptoms, I've identified a possible condition with ${aiResponse.riskLevel} risk. Given the severity, I strongly recommend consulting a doctor. However, you can also continue with AI guidance — but please do not delay professional medical care.\n\nWould you like to consult a doctor on the platform, or continue with AI guidance for now?`
            : `Thank you for the details. Based on your symptoms, I've generated an initial assessment (see the panel on the right).\n\nWould you like to consult a doctor on the platform, or continue with AI guidance for now?`;
          setMessages(prev => [...prev, { sender: "ai", content: choiceMsg }]);
          setShowChoiceButtons(true);
        } else {
          // Fallback if no follow-up was provided but assessment isn't complete yet
          setMessages(prev => [...prev, { sender: "ai", content: aiResponse.followUpQuestion || "Could you provide more details about how long you've had this symptom and how severe it feels on a scale of 1 to 10?" }]);
        }
      } else {
        throw new Error("Invalid AI response");
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      setMessages(prev => [...prev, { sender: "ai", content: `Error: ${errorMessage}. Please check your AI API key or connection.` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleContinueAI = () => {
    setShowChoiceButtons(false);
    setContinueMode(true);
    setShowDoctorCards(false);
    const isHighRisk = analysisData?.riskLevel === 'High' || analysisData?.riskLevel === 'Critical';
    const continueMsg = isHighRisk
      ? "I understand you'd like to continue with AI guidance. I'll do my best to help, but because your symptoms may be serious, I strongly recommend you do not delay seeking professional medical care.\n\nHow can I help you further? Feel free to ask questions about your symptoms, what to monitor, or general care advice."
      : "Sure! I'll continue to guide you. You can ask me about your symptoms, what to watch for, general care tips, or any health-related questions.\n\nRemember, if your symptoms worsen or new concerning symptoms appear, please consult a doctor promptly.\n\nWhat would you like to know?";
    setMessages(prev => [...prev,
    { sender: "user", content: "Continue with AI guidance" },
    { sender: "ai", content: continueMsg }
    ]);
  };

  const startNewChat = () => {
    setMessages([]);
    setShowAnalysis(false);
    setAnalysisData(null);
    setError("");
    setShowChoiceButtons(false);
    setShowDoctorCards(false);
    setContinueMode(false);
    setIsFindingDoctors(false);
    setFetchedDoctors([]);
    setUploadedImageUrl(null);
    setUploadKey(prev => prev + 1);
    setSessionId(Date.now().toString());
  };

  // Receives real Cloudinary URL from MediaUploadButton after successful backend upload
  const handleUpload = (url) => {
    setUploadedImageUrl(url);
  };

  return (
    <Box
      sx={{
        height: { xs: "calc(100dvh - 6.75rem)", md: "calc(100vh - 8.5rem)" },
        minHeight: "480px",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: 2.5,
      }}
    >
      {/* Main Chat Area */}
      <div className={`flex flex-col flex-1 min-h-0 min-w-0 h-full transition-all duration-300 ${showAnalysis ? 'w-full md:w-7/12 lg:w-8/12' : 'w-full'}`}>
        {error && (
          <div className="mb-3 p-3 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        <ChatWindow
          variant="assistant"
          title="MediAI Assistant"
          footerNote="MediAI provides initial clinical guidance, not a medical diagnosis."
          headerLeft={
            <div className="h-8 w-8 rounded-full bg-[#F4F7FC] border border-[#E5E5E5] flex items-center justify-center shrink-0">
              <img
                src="/logo-icon.png"
                alt="MediAI"
                className="h-5 w-5 object-contain"
              />
            </div>
          }
          messages={messages}
          emptyState={
            <div className="w-full min-w-0 max-w-2xl mx-auto flex flex-col items-center text-center py-2">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-white border border-[#E5E7EB] flex items-center justify-center shadow-[0_8px_24px_-8px_rgba(40,85,255,0.2)] mb-4"
              >
                <img
                  src="/logo-icon.png"
                  alt="MediAI"
                  className="h-6 w-6 sm:h-7 sm:w-7 object-contain"
                />
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F7FC] border border-[#E2E8F0] text-[#1E44D9] text-[11.5px] font-medium mb-3"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Symptom Checker
              </motion.div>

              <motion.h3
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="text-[22px] sm:text-[28px] font-semibold tracking-tight text-[#0B1D3A] leading-tight"
              >
                How can MediAI help today?
              </motion.h3>
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="mt-2 text-[13.5px] sm:text-[14px] text-[#64748B] max-w-md leading-relaxed"
              >
                Describe your symptoms for an initial assessment and specialist routing.
              </motion.p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
                {STARTER_PROMPTS.map((opt, idx) => (
                  <motion.button
                    key={opt}
                    type="button"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.18 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => handleSendMessage(opt, null)}
                    disabled={isTyping}
                    className="group flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-[#F8FAFF] border border-[#E5ECF6] text-left text-[13px] font-medium text-[#0B1D3A] hover:border-[#2855FF] hover:bg-[#F0F5FF] hover:text-[#1E44D9] transition-all duration-150 cursor-pointer disabled:opacity-50"
                  >
                    <span className="leading-snug">{opt}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#94A3B8] group-hover:text-[#1E44D9] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </motion.button>
                ))}
              </div>
            </div>
          }
          isTyping={isTyping}
          onSendMessage={handleSendMessage}
          disabled={showChoiceButtons || isTyping}
          placeholder="Describe your symptoms..."
          headerRight={
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <MuiButton
                type="button"
                variant="outlined"
                size="small"
                onClick={() => setIsHistoryOpen(true)}
                aria-label="History"
                startIcon={<History size={14} strokeWidth={1.7} />}
                sx={{
                  borderRadius: "999px",
                  minWidth: { xs: 34, sm: "auto" },
                  px: { xs: 1, sm: 1.5 },
                  py: 0.6,
                  fontSize: "12.5px",
                  fontWeight: 500,
                  textTransform: "none",
                  color: "#0B1D3A",
                  borderColor: "#E5E7EB",
                  "& .MuiButton-startIcon": { mr: { xs: 0, sm: 0.75 }, ml: 0 },
                  "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#FFFFFF" },
                }}
              >
                <span className="hidden sm:inline">History</span>
              </MuiButton>
              <MuiButton
                type="button"
                variant="contained"
                size="small"
                disableElevation
                onClick={startNewChat}
                startIcon={<Plus size={14} strokeWidth={2} />}
                sx={{
                  borderRadius: "999px",
                  px: { xs: 1.4, sm: 1.75 },
                  py: 0.6,
                  fontSize: "12.5px",
                  fontWeight: 500,
                  textTransform: "none",
                  bgcolor: "#2855FF",
                  "&:hover": { bgcolor: "#1E44D9" },
                }}
              >
                New chat
              </MuiButton>
            </Stack>
          }
        />
        {/* Choice Buttons */}
        {showChoiceButtons && (
          <div className="flex gap-2 mt-3 px-4 animate-in slide-in-from-bottom-2 duration-300 flex-wrap">
            <Button
              className="flex-1 h-12 bg-[#2855FF] hover:bg-[#1E44D9] text-white font-semibold gap-2 shadow-lg shadow-blue-100 min-w-35"
              onClick={() => handleConsultDoctor("Find Doctors")}
            >
              <Stethoscope className="h-5 w-5" /> Find Doctors
            </Button>
            <Button
              className="flex-1 h-12 bg-[#2855FF] hover:bg-[#1E44D9] text-white font-semibold gap-2 shadow-lg shadow-blue-100 min-w-35"
              onClick={() => handleConsultDoctor("Book Appointment")}
            >
              <Calendar className="h-5 w-5" /> Book Appointment
            </Button>
            <Button variant="outline" className="flex-1 h-12 border-slate-200 text-slate-700 font-semibold gap-2 hover:bg-slate-50 min-w-40" onClick={handleContinueAI}>
              <MessageSquare className="h-5 w-5" /> Continue with AI
            </Button>
          </div>
        )}
      </div>

      {/* Right Panel */}
      {(showAnalysis || showDoctorCards) && (
        <div className="w-full md:w-5/12 lg:w-4/12 h-full overflow-y-auto space-y-4 animate-in slide-in-from-right fade-in pb-4 pr-1 scrollbar-thin scrollbar-thumb-slate-200">

          {/* Analysis View */}
          {showAnalysis && analysisData && !showDoctorCards && (
            <div className="space-y-4">
              {(() => {
                const isHigh = analysisData.riskLevel === 'High' || analysisData.riskLevel === 'Critical';
                return (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: "14px",
                      border: "1px solid",
                      borderColor: isHigh ? "#FECACA" : "#FDE68A",
                      bgcolor: isHigh ? "#FEF2F2" : "#FFFBEB",
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                      <AlertCircle className={`h-5 w-5 shrink-0 mt-0.5 ${isHigh ? "text-red-600" : "text-amber-600"}`} />
                      <Box>
                        <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: isHigh ? "#7F1D1D" : "#78350F" }}>
                          Initial assessment (Risk: {analysisData.riskLevel})
                        </Typography>
                        <Typography sx={{ fontSize: "12px", color: isHigh ? "#991B1B" : "#92400E", mt: 0.5, lineHeight: 1.5 }}>
                          This is an AI-generated assessment and not a definitive medical diagnosis. Please consult a doctor for confirmation.
                        </Typography>
                        {analysisData.emergencyWarning && (
                          <p className="text-xs font-bold text-red-700 mt-2 bg-red-100 p-2 rounded border border-red-200">
                            WARNING: {analysisData.emergencyWarning}
                          </p>
                        )}
                      </Box>
                    </Stack>
                  </Paper>
                );
              })()}

              <Card className="shadow-sm border-slate-200">
                <CardContent className="p-4 space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-1.5">
                      <Activity className="h-4 w-4 text-[#0B1D3A]" />
                      Possible Condition
                    </h4>
                    <p className="text-sm text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                      {analysisData.possibleCondition || "Analysis not completed"}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-1.5">
                      <Stethoscope className="h-4 w-4 text-[#0B1D3A]" />
                      Recommended Specialist
                    </h4>
                    <Badge variant="outline" className="bg-[#f5f5f5] text-[#0B1D3A] border-[rgba(11, 29, 58,0.12)] font-medium px-2.5 py-0.5">
                      {analysisData.recommendedSpecialization || "General Physician"}
                    </Badge>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-1.5">
                      <MessageSquare className="h-4 w-4 text-[#0B1D3A]" />
                      Prevention & Advice
                    </h4>
                    <p className="text-sm text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed">
                      {analysisData.preventionAdvice || "No specific advice provided."}
                    </p>
                  </div>

                  {analysisData.suggestedPrescriptions && analysisData.suggestedPrescriptions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-2">
                        <Activity className="h-4 w-4 text-[#0B1D3A]" />
                        Over-the-Counter (OTC) Suggestions
                      </h4>
                      <ul className="space-y-2">
                        {analysisData.suggestedPrescriptions.map((rx, idx) => (
                          <li key={idx} className="text-sm bg-slate-50 p-3 rounded-lg border border-slate-100 flex flex-col gap-1">
                            <div className="flex justify-between items-start">
                              <strong className="text-slate-800">{rx.name}</strong>
                              <Badge variant="secondary" className="text-[10px] h-5 bg-slate-200 text-slate-600">OTC</Badge>
                            </div>
                            <span className="text-xs font-medium text-slate-600">{rx.dosage} • {rx.duration}</span>
                            {rx.notes && <span className="text-xs text-slate-500 mt-1">{rx.notes}</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Doctor Cards View */}
          {showDoctorCards && (
            <div className="space-y-3 pb-2">
              <div className="sticky top-0 bg-[#FAFAFA] z-10 py-2 border-b border-slate-200 mb-4 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-[#0B1D3A]" /> Recommended Doctors
                </h3>
              </div>

              {fetchedDoctors.length === 0 && !isFindingDoctors && (
                <div className="text-center p-6 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-sm text-slate-500">No doctors found for this specialization at the moment.</p>
                </div>
              )}

              {fetchedDoctors.map(doctor => (
                <Card key={doctor._id} className="overflow-hidden hover:border-blue-300 transition-colors shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <img
                        src={doctor.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.fullName)}&background=0D8ABC&color=fff`}
                        alt={doctor.fullName}
                        className="w-14 h-14 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-900 text-sm truncate">{formatDoctorName(doctor.fullName)}</h4>
                        <p className="text-xs text-slate-500 truncate">{doctor.specialization} • {doctor.experience} yrs exp</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs font-medium text-amber-600 flex items-center bg-amber-50 px-1.5 py-0.5 rounded">
                            ★ {doctor.rating || '4.5'}
                          </span>
                          <span className="text-xs font-medium text-[#0B1D3A] bg-[#f5f5f5] px-1.5 py-0.5 rounded">
                            ₹{doctor.consultationFee}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                      <Button asChild variant="outline" className="flex-1 h-9 text-xs border-[rgba(11, 29, 58,0.12)] text-[#0B1D3A] hover:bg-[#f5f5f5] hover:text-blue-800">
                        <Link href={`/patient/doctor-recommendation?doctorId=${doctor._id}`}>View Profile</Link>
                      </Button>
                      <Button asChild className="flex-1 h-9 text-xs bg-[#2855FF] hover:bg-[#1E44D9] text-white shadow-sm">
                        <Link href={`/patient/chat?doctorId=${doctor._id}`}>Message</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                variant="ghost"
                className="w-full mt-4 text-slate-500 hover:text-[#0B1D3A] text-sm"
                onClick={() => { setShowDoctorCards(false); setShowAnalysis(true); }}
              >
                Back to Analysis Report
              </Button>
            </div>
          )}

        </div>
      )}

      <Modal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} title="Chat History">
        {chatHistory.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No past chats found.</p>
        ) : (
          <div className="space-y-3">
            {chatHistory.map(session => (
              <div
                key={session.id}
                onClick={() => loadSession(session)}
                className={`p-3 rounded-lg border cursor-pointer hover:bg-slate-50 transition-colors flex justify-between items-start gap-4 ${session.id === sessionId ? 'border-blue-500 bg-[#f5f5f5]/50' : 'border-slate-200'}`}
              >
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-sm font-semibold text-slate-800 truncate">{session.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{new Date(session.date).toLocaleString()}</p>
                </div>
                <button
                  onClick={(e) => deleteSession(session.id, e)}
                  className="text-slate-400 hover:text-red-500 shrink-0 p-1 rounded hover:bg-red-50"
                  title="Delete chat"
                >
                  <span className="sr-only">Delete</span>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </Box>
  );
}
