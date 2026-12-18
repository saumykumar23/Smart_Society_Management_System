import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, QrCode, Share2, Download, Printer, ShieldCheck,
  Calendar, Clock, User, Home, Phone, Copy, Check, Sparkles
} from 'lucide-react'
import QRCode from 'qrcode'
import Button from '../ui/Button'
import toast from 'react-hot-toast'

export default function VisitorPassModal({ isOpen, onClose, passData }) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const printRef = useRef(null)

  // Default fallback pass data if not passed
  const pass = passData || {
    id: 'VP-84920',
    visitorName: 'Amit Verma',
    visitorPhone: '+91 98231 45678',
    hostName: 'Rajesh Patel',
    hostApartment: 'A-402',
    purpose: 'Personal Guest',
    validDate: new Date().toISOString().split('T')[0],
    validTime: '10:00 AM - 10:00 PM',
    status: 'Approved',
  }

  const passPayload = JSON.stringify({
    passId: pass.id,
    guest: pass.visitorName,
    flat: pass.hostApartment,
    date: pass.validDate,
    society: 'Sunrise Heights Society',
  })

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(passPayload, {
        width: 240,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR code generation failed:', err))
    }
  }, [isOpen, passPayload])

  if (!isOpen) return null

  const handleCopyCode = () => {
    navigator.clipboard.writeText(pass.id)
    setCopied(true)
    toast.success(`Pass Code ${pass.id} copied!`)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `🎫 *Sunrise Heights Society - Digital Visitor Pass*\n\n` +
      `Hello *${pass.visitorName}*,\n` +
      `Your entry pass has been pre-approved!\n\n` +
      `📍 *Host Flat:* ${pass.hostApartment} (${pass.hostName})\n` +
      `📅 *Date:* ${pass.validDate}\n` +
      `⏰ *Valid Window:* ${pass.validTime}\n` +
      `🔑 *Pass Code:* *${pass.id}*\n\n` +
      `Please show this pass code or QR code at Main Security Gate 1 for instant access.`
    )
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 px-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-primary-600 text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <ShieldCheck size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Digital Visitor Pass</h3>
              <p className="text-[11px] text-emerald-100">Sunrise Heights Society Gate Access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 text-white/80 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Printable Pass Card */}
        <div ref={printRef} className="p-6 space-y-4">
          {/* Badge Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-emerald-50/70 to-slate-50 dark:from-emerald-950/20 dark:to-gray-800/60 border border-emerald-200/60 dark:border-emerald-800/30 text-center relative overflow-hidden">
            <div className="absolute top-3 right-3">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white tracking-wide uppercase">
                Active Pass
              </span>
            </div>

            {/* QR Code */}
            <div className="my-2 flex justify-center">
              <div className="p-2.5 bg-white rounded-2xl shadow-md border border-gray-100 inline-block">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="Visitor QR Pass" className="w-40 h-40 object-contain rounded-lg" />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-gray-400">
                    <QrCode size={48} className="animate-pulse" />
                  </div>
                )}
              </div>
            </div>

            {/* Pass ID with 1-click Copy */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700 shadow-sm mt-1">
              <span className="text-xs font-mono font-bold text-gray-800 dark:text-gray-200">{pass.id}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="text-gray-400 hover:text-emerald-600 transition-colors"
                title="Copy Pass Code"
              >
                {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              </button>
            </div>

            {/* Guest & Host Details */}
            <div className="mt-4 pt-3 border-t border-emerald-200/50 dark:border-emerald-800/30 grid grid-cols-2 gap-2 text-left text-xs">
              <div>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">Guest Name</p>
                <p className="font-bold text-gray-900 dark:text-gray-100 truncate">{pass.visitorName}</p>
                <p className="text-[11px] text-gray-400">{pass.visitorPhone}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">Destination</p>
                <p className="font-bold text-emerald-600 dark:text-emerald-400">Flat {pass.hostApartment}</p>
                <p className="text-[11px] text-gray-400 truncate">{pass.hostName}</p>
              </div>
              <div className="mt-2">
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">Valid Date</p>
                <p className="font-semibold text-gray-800 dark:text-gray-200">{pass.validDate}</p>
              </div>
              <div className="mt-2">
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium">Gate Hours</p>
                <p className="font-semibold text-gray-800 dark:text-gray-200">{pass.validTime}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="w-full h-11 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.01]"
            >
              <Share2 size={16} /> Share Pass on WhatsApp
            </button>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="w-full text-xs font-semibold"
                leftIcon={<Printer size={14} />}
              >
                Print Pass
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="w-full text-xs text-gray-500"
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
