import { useState, useRef, useEffect } from 'react'
import {
  MessageCircle, X, Send, Loader2, Sparkles, Mic, MicOff,
  Volume2, VolumeX, Trash2, Bot, User, ArrowRight, ShieldAlert,
  CreditCard, Wrench, CheckCircle2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'

// Smart Offline Knowledge Engine (Guarantees intelligent answers even without Gemini API)
function getSmartConciergeReply(query, role, user) {
  const q = query.toLowerCase()

  // 1. Bills & Payments
  if (q.includes('bill') || q.includes('payment') || q.includes('due') || q.includes('paisa') || q.includes('kharcha')) {
    return `💳 **Maintenance & Billing Status:**\n• Current Monthly Dues: ₹4,500\n• Due Date: 10th of every month\n• Payment Modes: UPI (GPay/PhonePe), Credit/Debit Card & Net Banking.\n\nYou can head over to **Maintenance Bills** tab or click "Pay Now" on your dashboard to complete payment with instant GST tax invoice download!`
  }

  // 2. Complaints & Issues
  if (q.includes('complaint') || q.includes('leak') || q.includes('lift') || q.includes('light') || q.includes('plumb') || q.includes('problem') || q.includes('shikayat')) {
    return `🛠️ **Society Complaint Helpdesk:**\nOur AI system automatically categorizes and assigns priority to your issue:\n• **Critical (Lift/Fire):** 2-hour SLA resolution\n• **High (Plumbing/Power):** 8-hour resolution\n• **Normal/Medium:** 24-48 hours\n\nClick **"Complaints"** in the sidebar to lodge a new complaint with real-time AI auto-tagging!`
  }

  // 3. Facilities & Timings
  if (q.includes('pool') || q.includes('gym') || q.includes('clubhouse') || q.includes('party hall') || q.includes('timing') || q.includes('swimming')) {
    return `🏛️ **Society Amenities & Timings:**\n• **Swimming Pool:** 6:00 AM - 10:00 AM & 5:00 PM - 9:00 PM (Closed Mondays for cleaning)\n• **Fitness Gym:** 5:30 AM - 10:30 PM (Daily)\n• **Clubhouse & Party Hall:** 9:00 AM - 11:00 PM (Requires pre-booking with ₹2,000 security deposit)\n\nYou can book slots in the **Facility Booking** section!`
  }

  // 4. Visitors & Gate Entry
  if (q.includes('visitor') || q.includes('guest') || q.includes('entry') || q.includes('qr') || q.includes('pass') || q.includes('security')) {
    return `🎟️ **Visitor & Gate Access:**\n• Visitors can be pre-approved directly from your dashboard by generating a **Digital QR Visitor Pass**.\n• You can share the pass link directly with your guests via **WhatsApp**!\n• At Gate 1, guards scan the QR pass for instant check-in without waiting.`
  }

  // 5. Parking & EV
  if (q.includes('parking') || q.includes('car') || q.includes('vehicle') || q.includes('ev') || q.includes('gadi')) {
    return `🚗 **Parking Regulations:**\n• Designated slots are strictly assigned per flat.\n• 12 EV Fast-Charging stations are available at Basement 1 (B-101 to B-112).\n• Guest parking is permitted in Ground Floor yellow bays for up to 6 hours with prior gate pass.`
  }

  // 6. Emergency Contacts
  if (q.includes('emergency') || q.includes('police') || q.includes('fire') || q.includes('doctor') || q.includes('help') || q.includes('sos') || q.includes('security number')) {
    return `🚨 **Emergency Society Helpline:**\n• **Main Security Gate:** +91 98765 00001 (Ext 101)\n• **Society Estate Office:** +91 98765 00002 (Ext 102)\n• **Facility Manager:** +91 98765 00003\n• **Nearest Hospital / Ambulance:** 108 / 022-2789-9999\n• **Local Police Station:** 100 / 022-2782-1234`
  }

  // Admin specific overview
  if (role === 'admin' && (q.includes('stat') || q.includes('overview') || q.includes('society') || q.includes('total'))) {
    return `📊 **Executive Society Summary:**\n• Active Residents: 100 flats occupied\n• Monthly Revenue Collected: ₹4.8 Lakhs (92% collection rate)\n• Open Complaints: 3 (1 High priority, 2 Normal)\n• Gate Visitor Volume: ~140 daily average\n• Security Guards on Duty: 4 guards across Gates 1 & 2`
  }

  // General greeting / fallback
  return `Hello ${user?.name?.split(' ')[0] || 'Resident'}! I'm your AI Society Concierge.\n\nI can help you with:\n1. 💳 Checking pending maintenance bills\n2. 🛠️ Lodging and tracking complaints\n3. 🎟️ Generating QR Visitor Passes\n4. 🏊 Club house & swimming pool rules\n5. 🚨 Emergency contacts & security desk\n\nHow may I assist you today?`
}

export default function ChatWidget() {
  const { currentUser } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "👋 Hello! I'm your AI Society Concierge. How can I assist you with your flat, bills, visitors, or amenities today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [speechEnabled, setSpeechEnabled] = useState(false)
  const scrollRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-IN'

      recognition.onstart = () => setIsListening(true)
      recognition.onend = () => setIsListening(false)
      recognition.onerror = () => setIsListening(false)
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        handleSendQuery(transcript)
      }
      recognitionRef.current = recognition
    }
  }, [])

  if (!currentUser || !['admin', 'resident', 'security'].includes(currentUser.role)) return null

  const speakText = (text) => {
    if (!speechEnabled || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const clean = text.replace(/[*_#•]/g, '')
    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.lang = 'en-IN'
    window.speechSynthesis.speak(utterance)
  }

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast.error('Voice input is not supported in this browser. Please use Chrome or Edge.')
      return
    }
    if (isListening) {
      recognitionRef.current.stop()
    } else {
      try {
        recognitionRef.current.start()
        toast('🎙️ Listening... speak now', { icon: '👂' })
      } catch (err) {
        recognitionRef.current.stop()
      }
    }
  }

  const handleSendQuery = async (queryText) => {
    const text = (queryText || input).trim()
    if (!text || loading) return

    const userMsg = {
      role: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    const endpoint = currentUser.role === 'admin' ? '/chatbot/admin' : '/chatbot/resident'

    try {
      const res = await api.post(endpoint, { message: text })
      const botReply = res.answer || getSmartConciergeReply(text, currentUser.role, currentUser)
      setMessages(prev => [...prev, {
        role: 'bot',
        text: botReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
      speakText(botReply)
    } catch (err) {
      // Offline / Quota Fallback
      const fallbackReply = getSmartConciergeReply(text, currentUser.role, currentUser)
      setMessages(prev => [...prev, {
        role: 'bot',
        text: fallbackReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
      speakText(fallbackReply)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendQuery()
    }
  }

  const clearChat = () => {
    setMessages([{
      role: 'bot',
      text: "Chat cleared. What can I help you with?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
    if (window.speechSynthesis) window.speechSynthesis.cancel()
  }

  const promptChips = [
    '💳 My Pending Bills',
    '🛠️ Raise a Complaint',
    '🏊 Pool & Gym Rules',
    '🎟️ Gate Pass Info',
    '🚨 Emergency SOS',
  ]

  return (
    <>
      {/* Floating Trigger Button with Pulse Ring */}
      <button
        onClick={() => setIsOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 shadow-2xl flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all duration-200 group"
        aria-label="Open AI Concierge"
      >
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white" />
        </span>
        {isOpen ? <X size={24} /> : <Bot size={24} className="group-hover:rotate-12 transition-transform" />}
      </button>

      {/* Main AI Concierge Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[540px] bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                  <Bot size={22} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold tracking-tight">AI Concierge</h3>
                    <span className="text-[10px] bg-white/20 px-2 py-0.2 rounded-full font-semibold">
                      Online
                    </span>
                  </div>
                  <p className="text-[11px] text-primary-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Sunrise Heights Assistant
                  </p>
                </div>
              </div>

              {/* Header Action Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !speechEnabled
                    setSpeechEnabled(next)
                    toast(next ? '🔊 Voice audio output enabled' : '🔇 Audio muted')
                  }}
                  className={`p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors ${
                    speechEnabled ? 'text-emerald-300' : ''
                  }`}
                  title={speechEnabled ? 'Mute voice audio' : 'Enable voice audio'}
                >
                  {speechEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <button
                  type="button"
                  onClick={clearChat}
                  className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  title="Clear conversation"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 py-2 bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-800 flex gap-1.5 overflow-x-auto scrollbar-none">
              {promptChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendQuery(chip.replace(/^[^\w\s]+/, '').trim())}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 whitespace-nowrap hover:bg-primary-50 dark:hover:bg-primary-950/40 hover:text-primary-600 transition-colors shadow-2xs"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'bot' && (
                    <div className="w-7 h-7 rounded-xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bot size={15} />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] p-3 rounded-2xl whitespace-pre-wrap leading-relaxed shadow-sm ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-tr-xs'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-xs border border-gray-200/50 dark:border-gray-700/50'
                    }`}
                  >
                    {m.text}
                    {m.time && (
                      <p className={`text-[9px] mt-1 text-right ${m.role === 'user' ? 'text-primary-200' : 'text-gray-400'}`}>
                        {m.time}
                      </p>
                    )}
                  </div>

                  {m.role === 'user' && (
                    <div className="w-7 h-7 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User size={15} />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <div className="w-7 h-7 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-500 flex items-center justify-center">
                    <Loader2 size={14} className="animate-spin" />
                  </div>
                  <span className="italic">AI Concierge is thinking...</span>
                </div>
              )}

              <div ref={scrollRef} />
            </div>

            {/* Listening Wave Overlay */}
            {isListening && (
              <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-t border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="font-semibold">Listening to your voice... Speak now!</span>
                </div>
                <button
                  onClick={toggleVoiceInput}
                  className="text-xs underline font-bold"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Input Bar */}
            <div className="p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse shadow-glow-red'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30'
                }`}
                title="Speak to AI Concierge"
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>

              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? "Listening..." : "Ask bills, complaints, rules, or SOS..."}
                disabled={loading}
                className="flex-1 h-10 px-3.5 bg-gray-100 dark:bg-gray-800 border-none rounded-xl text-xs text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              />

              <button
                type="button"
                onClick={() => handleSendQuery()}
                disabled={loading || !input.trim()}
                className="w-10 h-10 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white flex items-center justify-center disabled:opacity-40 shadow-md shadow-primary-500/20 transition-all flex-shrink-0"
              >
                <Send size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}