import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, CheckCircle2, ShieldCheck, QrCode, CreditCard,
  Building, Lock, ArrowRight, Loader2, Sparkles, Smartphone
} from 'lucide-react'
import Button from '../ui/Button'
import Confetti from '../ui/Confetti'
import { formatCurrency } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function PaymentModal({ bill, isOpen, onClose, onSuccess }) {
  const [activeTab, setActiveTab] = useState('upi') // 'upi' | 'card' | 'netbanking'
  const [upiApp, setUpiApp] = useState('gpay')
  const [upiId, setUpiId] = useState('resident@okhdfcbank')
  const [cardNumber, setCardNumber] = useState('4532 8921 7840 9120')
  const [cardExpiry, setCardExpiry] = useState('12/28')
  const [cardCvv, setCardCvv] = useState('892')
  const [cardName, setCardName] = useState('Rajesh Patel')
  const [selectedBank, setSelectedBank] = useState('HDFC Bank')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  if (!isOpen || !bill) return null

  const handlePay = async () => {
    setIsProcessing(true)
    // Simulate realistic 2.5s payment gateway verification
    await new Promise((r) => setTimeout(r, 2200))
    setIsProcessing(false)
    setIsSuccess(true)
    setShowConfetti(true)

    // Call success handler
    if (onSuccess) {
      onSuccess(bill.id, activeTab.toUpperCase())
    }
  }

  const handleClose = () => {
    setIsSuccess(false)
    setShowConfetti(false)
    onClose()
  }

  return (
    <>
      {showConfetti && <Confetti duration={4000} onComplete={() => setShowConfetti(false)} />}

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 bg-gradient-to-r from-primary-600 to-indigo-600 text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <ShieldCheck size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold">Secure Society Checkout</h3>
                <p className="text-xs text-primary-100">256-Bit SSL Encrypted Payment</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 rounded-full hover:bg-white/20 text-white/80 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Bill Summary Strip */}
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Maintenance Bill</span>
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-0.5">
                  Month: {bill.month} · Flat: {bill.residentApartment || 'A-402'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-gray-400">Total Payable</span>
                <p className="text-xl font-black text-primary-600 dark:text-primary-400">
                  {formatCurrency(bill.amount)}
                </p>
              </div>
            </div>

            {/* Success State */}
            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6 space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center mx-auto shadow-glow-green">
                  <CheckCircle2 size={36} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100">Payment Successful!</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Transaction ID: <span className="font-mono font-bold text-gray-700 dark:text-gray-300">TXN{Date.now().toString().slice(-8)}</span>
                  </p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">
                    Receipt sent to your registered email & WhatsApp
                  </p>
                </div>
                <div className="pt-2 flex justify-center gap-3">
                  <Button onClick={handleClose} variant="outline" size="sm">
                    Close
                  </Button>
                  <Button
                    onClick={() => {
                      toast.success('Invoice receipt PDF generated!')
                      handleClose()
                    }}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    View Invoice Receipt
                  </Button>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Payment Method Tabs */}
                <div className="grid grid-cols-3 gap-2 bg-gray-100 dark:bg-gray-800/80 p-1 rounded-2xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('upi')}
                    className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'upi'
                        ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-300 shadow-sm'
                        : 'text-gray-500'
                    }`}
                  >
                    <Smartphone size={14} /> UPI / QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('card')}
                    className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'card'
                        ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-300 shadow-sm'
                        : 'text-gray-500'
                    }`}
                  >
                    <CreditCard size={14} /> Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('netbanking')}
                    className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === 'netbanking'
                        ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-300 shadow-sm'
                        : 'text-gray-500'
                    }`}
                  >
                    <Building size={14} /> Net Banking
                  </button>
                </div>

                {/* Tab 1: UPI */}
                {activeTab === 'upi' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'gpay', label: 'Google Pay' },
                        { id: 'phonepe', label: 'PhonePe' },
                        { id: 'paytm', label: 'Paytm' },
                      ].map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setUpiApp(app.id)}
                          className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                            upiApp === app.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/20'
                              : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                        >
                          {app.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                      <div className="w-14 h-14 bg-white p-1 rounded-xl shadow-sm border border-gray-200 flex items-center justify-center flex-shrink-0">
                        <QrCode size={44} className="text-gray-900" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-900 dark:text-gray-100">Scan Society UPI QR</p>
                        <p className="text-[11px] text-gray-500">Scan using any UPI App (GPay, Paytm, PhonePe)</p>
                        <span className="text-[10px] text-primary-600 font-mono">smartsociety@icici</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                        Or enter UPI ID / VPA
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full h-10 px-3.5 text-xs rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                        placeholder="yourname@upi"
                      />
                    </div>
                  </div>
                )}

                {/* Tab 2: Credit / Debit Card */}
                {activeTab === 'card' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full h-10 px-3.5 text-xs font-mono rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                          Valid Thru (MM/YY)
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full h-10 px-3.5 text-xs font-mono rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                          CVV
                        </label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full h-10 px-3.5 text-xs font-mono rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full h-10 px-3.5 text-xs rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                )}

                {/* Tab 3: Net Banking */}
                {activeTab === 'netbanking' && (
                  <div className="space-y-3">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1">
                      Select Your Bank:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank'].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                            selectedBank === bank
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/20'
                              : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submit Action */}
                <div className="pt-2">
                  <Button
                    onClick={handlePay}
                    loading={isProcessing}
                    className="w-full h-12 text-sm font-bold bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
                  >
                    <Lock size={16} /> Pay {formatCurrency(bill.amount)} Securely
                  </Button>
                  <p className="text-[10px] text-center text-gray-400 mt-2 flex items-center justify-center gap-1">
                    <ShieldCheck size={12} className="text-green-500" /> Authorized payment partner with instant GST receipt
                  </p>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </>
  )
}
