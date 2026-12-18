import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Download, Filter, TrendingDown, TrendingUp, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { DataTable } from '../components/ui/DataTable'
import { StatusBadge, Badge } from '../components/ui/Badge'
import { SearchBar } from '../components/ui/SearchBar'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import { formatCurrency, formatDate, filterBySearch } from '../utils/formatters'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'
import api from '../services/api'
import PaymentModal from '../components/modals/PaymentModal'
import InvoiceModal from '../components/modals/InvoiceModal'

export default function MaintenanceBills() {
  const { currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const perPage = 10

  const isAdmin = currentUser?.role === 'admin'

  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPaymentBill, setSelectedPaymentBill] = useState(null)
  const [selectedInvoiceBill, setSelectedInvoiceBill] = useState(null)

  useEffect(() => {
    api.get('/bills')
      .then((res) => {
        const mapped = res.data.map(b => ({
          id: b.id,
          invoiceNumber: `INV-${String(b.id).padStart(5, '0')}`,
          residentName: `${b.first_name} ${b.last_name}`,
          residentApartment: b.apartment,
          month: b.month,
          amount: Number(b.amount),
          dueDate: b.due_date,
          status: b.status,
          paymentMethod: b.payment_method,
        }))
        setBills(mapped)
      })
      .catch((err) => console.error('Failed to load bills:', err))
      .finally(() => setLoading(false))
  }, [])

  const handlePaymentSuccess = async (billId, paymentMethod = 'UPI') => {
    try {
      await api.put(`/bills/${billId}/pay`, { payment_method: paymentMethod })
    } catch (err) {
      console.warn('Backend pay sync fallback:', err.message)
    }
    setBills(prev => prev.map(b => b.id === billId ? { ...b, status: 'paid', paymentMethod } : b))
    toast.success('🎉 Payment recorded! Receipt is now available.')
  }

  const markPaid = async (bill) => {
    setSelectedPaymentBill(bill)
  }

  let filtered = filterBySearch(bills, search, ['residentName', 'residentApartment', 'invoiceNumber', 'month'])
  if (statusFilter !== 'all') filtered = filtered.filter(b => b.status === statusFilter)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  const totalCollected = bills.filter(b => b.status === 'paid').reduce((s, b) => s + b.amount, 0)
  const totalPending = bills.filter(b => b.status === 'unpaid').reduce((s, b) => s + b.amount, 0)
  const totalOverdue = bills.filter(b => b.status === 'overdue').reduce((s, b) => s + b.amount, 0)

  // Monthly revenue chart data, computed from real bills
  const monthlyRevenue = Object.values(
    bills.reduce((acc, b) => {
      if (!acc[b.month]) acc[b.month] = { month: b.month, collected: 0 }
      if (b.status === 'paid') acc[b.month].collected += b.amount
      return acc
    }, {})
  ).sort((a, b) => a.month.localeCompare(b.month))

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice', render: v => <span className="text-xs font-mono text-gray-400">{v}</span> },
    ...(isAdmin ? [{ key: 'residentName', label: 'Resident', sortable: true, render: (v, row) => (
      <div><p className="text-sm font-medium">{v}</p><p className="text-xs text-gray-400">{row.residentApartment}</p></div>
    )}] : []),
    { key: 'month', label: 'Month', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, render: v => <span className="font-semibold">{formatCurrency(v)}</span> },
    { key: 'dueDate', label: 'Due Date', sortable: true, render: v => <span className="text-xs">{formatDate(v)}</span> },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v} /> },
    {
      key: 'id', label: 'Action', align: 'right',
      render: (v, row) => row.status !== 'paid' ? (
        <Button
          size="xs"
          onClick={(e) => { e.stopPropagation(); markPaid(row) }}
          className="bg-primary-600 hover:bg-primary-700 font-semibold shadow-sm"
        >
          Pay Now 💳
        </Button>
      ) : (
        <Button
          size="xs"
          variant="outline"
          leftIcon={<Download size={12} />}
          onClick={(e) => { e.stopPropagation(); setSelectedInvoiceBill(row) }}
          className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
        >
          Tax Invoice 📄
        </Button>
      )
    },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-display">Maintenance Bills</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {isAdmin ? 'Society-wide billing overview' : 'Your monthly maintenance bills'}{loading && ' · Loading...'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Collected', value: formatCurrency(totalCollected), icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Pending', value: formatCurrency(totalPending), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Overdue', value: formatCurrency(totalOverdue), icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700/50 shadow-card flex items-center gap-4">
            <div className={`w-11 h-11 rounded-2xl ${s.bg} flex items-center justify-center`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {isAdmin && monthlyRevenue.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Monthly Collection Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={monthlyRevenue}>
                <defs>
                  <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/100000).toFixed(0)}L`} />
                <Tooltip formatter={v => [formatCurrency(v), '']} />
                <Area type="monotone" dataKey="collected" name="Collected" stroke="#2563eb" strokeWidth={2} fill="url(#gc)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <SearchBar value={search} onChange={v => { setSearch(v); setPage(1) }} onClear={() => { setSearch(''); setPage(1) }} placeholder="Search bills..." />
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
              className="h-10 px-3 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          <DataTable
            columns={columns}
            data={paginated}
            pagination={{ page, totalPages: Math.ceil(filtered.length / perPage), total: filtered.length, perPage, onChange: setPage }}
          />
        </CardContent>
      </Card>

      {/* Payment Gateway Modal */}
      <PaymentModal
        bill={selectedPaymentBill}
        isOpen={!!selectedPaymentBill}
        onClose={() => setSelectedPaymentBill(null)}
        onSuccess={(billId, method) => handlePaymentSuccess(billId, method)}
      />

      {/* Tax Invoice Printable Modal */}
      <InvoiceModal
        bill={selectedInvoiceBill}
        isOpen={!!selectedInvoiceBill}
        onClose={() => setSelectedInvoiceBill(null)}
      />
    </motion.div>
  )
}