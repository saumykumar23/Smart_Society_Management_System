import { useRef } from 'react'
import { motion } from 'framer-motion'
import {
  X, Printer, Download, CheckCircle, ShieldCheck,
  Building2, Calendar, CreditCard, Hash, FileText
} from 'lucide-react'
import Button from '../ui/Button'
import { formatCurrency, formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'

export default function InvoiceModal({ bill, isOpen, onClose }) {
  const invoiceRef = useRef(null)

  if (!isOpen || !bill) return null

  const handlePrint = () => {
    window.print()
  }

  const invoiceNumber = bill.invoiceNumber || `INV-${String(bill.id || '1024').padStart(5, '0')}`
  const totalAmount = bill.amount || 4500
  const baseMaintenance = Math.round(totalAmount * 0.7)
  const sinkingFund = Math.round(totalAmount * 0.12)
  const waterCharges = Math.round(totalAmount * 0.1)
  const gst = totalAmount - (baseMaintenance + sinkingFund + waterCharges)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden my-6"
      >
        {/* Top Control Bar (Hidden during print) */}
        <div className="print:hidden flex items-center justify-between p-4 px-6 bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-primary-400" />
            <span className="text-sm font-bold">Tax Invoice Receipt</span>
            <span className="text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
              ✓ Verified Paid
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer size={13} /> Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/70 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Invoice Printable Document */}
        <div ref={invoiceRef} className="p-8 sm:p-10 space-y-6 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-900 font-sans">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-gray-200 dark:border-gray-800">
            <div>
              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
                <Building2 size={24} />
                <h2 className="text-xl font-black font-display tracking-tight text-gray-900 dark:text-white">
                  Sunrise Heights CHS Ltd.
                </h2>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Plot 42, Sector 18, Palm Beach Road, Navi Mumbai - 400705
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Reg No: <span className="font-mono">BOM/HSG/TC/10429/2021</span> · GSTIN: <span className="font-mono">27AAACS1234F1Z5</span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 font-black text-xs uppercase tracking-wider rounded-lg border border-green-300 dark:border-green-800">
                PAID RECEIPT
              </span>
              <p className="text-xs font-mono font-bold text-gray-700 dark:text-gray-300 mt-2">
                {invoiceNumber}
              </p>
              <p className="text-xs text-gray-400">Date: {bill.dueDate || '2026-03-01'}</p>
            </div>
          </div>

          {/* Billed To / Society Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/60 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Billed To (Resident)</span>
              <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                {bill.residentName || 'Rajesh Patel'}
              </p>
              <p className="text-gray-500 dark:text-gray-400">
                Apartment: <span className="font-semibold text-gray-800 dark:text-gray-200">{bill.residentApartment || 'A-402'}</span>
              </p>
              <p className="text-gray-400">Billing Cycle: {bill.month || 'Current'}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Payment Information</span>
              <p className="text-gray-700 dark:text-gray-300 mt-1">
                Status: <span className="text-emerald-600 font-bold">Successfully Paid</span>
              </p>
              <p className="text-gray-500">Method: {bill.paymentMethod || 'UPI / Online Portal'}</p>
              <p className="text-gray-400 font-mono text-[11px]">
                Txn Ref: TXN-{String(bill.id || '98231').padStart(8, '0')}
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 uppercase font-semibold text-[10px] tracking-wider border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="py-3 px-4">Item Description</th>
                  <th className="py-3 px-4 text-center">HSN/SAC</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                <tr>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">Monthly Society Maintenance</p>
                    <p className="text-[10px] text-gray-400">Elevator AMC, Common electricity, Security, Cleaning</p>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">999598</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(baseMaintenance)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">Sinking Fund Contribution</p>
                    <p className="text-[10px] text-gray-400">Building structural reserve fund (Non-taxable)</p>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">999598</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(sinkingFund)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">Water & Sanitation Charges</p>
                    <p className="text-[10px] text-gray-400">Municipal corporation water supply levy</p>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">999598</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(waterCharges)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">GST (18% Applicable)</p>
                    <p className="text-[10px] text-gray-400">CGST (9%) + SGST (9%)</p>
                  </td>
                  <td className="py-3 px-4 text-center text-gray-400">999598</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(gst)}</td>
                </tr>
              </tbody>
              <tfoot className="bg-gray-50/80 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 font-bold">
                <tr>
                  <td colSpan={2} className="py-3.5 px-4 text-sm text-gray-900 dark:text-white">
                    Total Amount Paid:
                  </td>
                  <td className="py-3.5 px-4 text-right text-base text-primary-600 dark:text-primary-400 font-black">
                    {formatCurrency(totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Footer / Signature */}
          <div className="flex flex-col sm:flex-row justify-between items-end gap-6 pt-4 text-xs text-gray-400">
            <div className="space-y-1">
              <p className="font-semibold text-gray-700 dark:text-gray-300">Terms & Notes:</p>
              <p className="text-[11px] leading-relaxed max-w-sm">
                This is a computer-generated tax invoice and payment acknowledgement. No physical signature is required.
              </p>
            </div>

            <div className="text-right">
              <div className="w-32 h-10 border-b border-gray-300 dark:border-gray-700 mx-auto sm:ml-auto flex items-end justify-center pb-1">
                <span className="font-serif italic text-primary-600 text-sm">Sunil Mehta</span>
              </div>
              <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 mt-1">Hon. Treasurer</p>
              <p className="text-[10px]">Sunrise Heights Society</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
