import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { UserPlus, Clock, CheckCircle, XCircle, Search, QrCode, Phone } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { StatusBadge } from '../components/ui/Badge'
import { SearchBar } from '../components/ui/SearchBar'
import { DataTable } from '../components/ui/DataTable'
import Button from '../components/ui/Button'
import { Input, Select } from '../components/ui/Input'
import { formatDateTime, formatRelative, filterBySearch } from '../utils/formatters'
import toast from 'react-hot-toast'
import api from '../services/api'

export default function VisitorEntry() {
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const [visitors, setVisitors] = useState([])
  const [residents, setResidents] = useState([])
  const [loadingData, setLoadingData] = useState(true)

  const loadVisitors = () => {
    api.get('/visitors')
      .then((res) => {
        const mapped = res.data.map(v => ({
          id: v.id,
          name: v.name,
          phone: v.phone,
          purpose: v.purpose,
          residentName: `${v.first_name} ${v.last_name}`,
          residentApartment: v.apartment,
          entryTime: v.entry_time,
          exitTime: v.exit_time,
          status: v.exit_time ? 'checked_out' : 'checked_in',
        }))
        setVisitors(mapped)
      })
      .catch((err) => console.error('Failed to load visitors:', err))
  }

  useEffect(() => {
    setLoadingData(true)
    Promise.all([
      api.get('/visitors'),
      api.get('/residents'),
    ]).then(([visitorsRes, residentsRes]) => {
      const mapped = visitorsRes.data.map(v => ({
        id: v.id,
        name: v.name,
        phone: v.phone,
        purpose: v.purpose,
        residentName: `${v.first_name} ${v.last_name}`,
        residentApartment: v.apartment,
        entryTime: v.entry_time,
        exitTime: v.exit_time,
        status: v.exit_time ? 'checked_out' : 'checked_in',
      }))
      setVisitors(mapped)
      setResidents(residentsRes.data.slice(0, 50))
    }).catch((err) => console.error('Failed to load data:', err))
      .finally(() => setLoadingData(false))
  }, [])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await api.post('/visitors', {
        name: data.name,
        phone: data.phone,
        purpose: data.purpose,
        resident_id: data.residentId,
        vehicle_no: data.vehicleNumber || null,
      })
      toast.success(`✅ Visitor ${data.name} checked in!`)
      reset()
      loadVisitors()
    } catch (err) {
      toast.error('Failed to check in visitor')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckOut = async (visitor) => {
    try {
      await api.put(`/visitors/${visitor.id}/exit`)
      toast.success(`${visitor.name} checked out`)
      loadVisitors()
    } catch (err) {
      toast.error('Failed to check out visitor')
    }
  }

  const columns = [
    { key: 'name', label: 'Visitor', sortable: true, render: (v, row) => (
      <div>
        <p className="font-medium">{v}</p>
        <p className="text-xs text-gray-400">{row.phone}</p>
      </div>
    )},
    { key: 'purpose', label: 'Purpose', render: v => <span className="text-sm">{v}</span> },
    { key: 'residentName', label: 'Host', render: (v, row) => <div><p className="text-sm">{v}</p><p className="text-xs text-gray-400">{row.residentApartment}</p></div> },
    { key: 'entryTime', label: 'Entry Time', sortable: true, render: v => <span className="text-xs">{formatDateTime(v)}</span> },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v} /> },
    {
      key: 'id', label: 'Action', render: (v, row) => (
        <div className="flex gap-1">
          {row.status === 'checked_in' && (
            <Button size="xs" variant="outline" onClick={() => handleCheckOut(row)}>Check Out</Button>
          )}
        </div>
      )
    },
  ]

  const stats = [
    { label: 'Total Visitors', value: visitors.length, color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-900/20' },
    { label: 'Checked In', value: visitors.filter(v => v.status === 'checked_in').length, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Checked Out', value: visitors.filter(v => v.status === 'checked_out').length, color: 'text-gray-600', bg: 'bg-gray-50 dark:bg-gray-800' },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-display">Visitor Entry Management</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage gate entries in real-time</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <div key={i} className={`${s.bg} rounded-2xl p-4 border border-gray-100 dark:border-gray-700/50 text-center`}>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="flex items-center gap-2"><UserPlus size={18} /> New Visitor Check-In</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <Input
                label="Visitor Name" required
                placeholder="Full name"
                error={errors.name?.message}
                {...register('name', { required: 'Required' })}
              />
              <Input
                label="Phone Number" required
                placeholder="+91 XXXXX XXXXX"
                error={errors.phone?.message}
                {...register('phone', { required: 'Required' })}
              />
              <Select label="Purpose" required {...register('purpose', { required: true })}>
                {['Guest', 'Delivery', 'Cab/Taxi', 'Maintenance staff', 'Family visit', 'Courier', 'Domestic help', 'Vendor'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
              <Select label="Visiting Resident" required {...register('residentId', { required: true })}>
                {residents.map(r => (
                  <option key={r.id} value={r.id}>{r.first_name} {r.last_name} — {r.apartment}</option>
                ))}
              </Select>
              <Input label="Vehicle Number (Optional)" placeholder="MH 01 AB 1234" {...register('vehicleNumber')} />
              <Button type="submit" fullWidth loading={loading} leftIcon={<CheckCircle size={15} />}>
                Check In & Log Entry
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Visitor Log {loadingData && '· Loading...'}</CardTitle>
              <SearchBar value={search} onChange={setSearch} onClear={() => setSearch('')} placeholder="Search..." size="sm" className="w-48" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <DataTable
              columns={columns}
              data={filterBySearch(visitors, search, ['name', 'purpose', 'residentName', 'residentApartment'])}
              compact
            />
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}