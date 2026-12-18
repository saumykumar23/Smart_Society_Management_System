import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Search, Calendar } from 'lucide-react'
import { SearchBar } from '../components/ui/SearchBar'
import { formatDate, formatRelative } from '../utils/formatters'
import { cn } from '../utils/cn'
import api from '../services/api'

const priorityColors = {
  urgent: 'border-l-4 border-red-400',
  important: 'border-l-4 border-amber-400',
  normal: 'border-l-4 border-green-400',
}

const priorityBadgeColors = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  important: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  normal: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

export default function NoticeBoard() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/notices')
      .then((res) => {
        const mapped = res.data.map(n => ({
          id: n.id,
          title: n.title,
          body: n.content,
          priority: n.priority,
          postedBy: n.posted_by_name,
          postedAt: n.created_at,
        }))
        setNotices(mapped)
      })
      .catch((err) => console.error('Failed to load notices:', err))
      .finally(() => setLoading(false))
  }, [])

  let filtered = notices
  if (search) {
    const q = search.toLowerCase()
    filtered = filtered.filter(n => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
  }

  const urgent = filtered.filter(n => n.priority === 'urgent')
  const regular = filtered.filter(n => n.priority !== 'urgent')

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-display">Notice Board</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Society announcements, updates, and important information{loading && ' · Loading...'}
        </p>
      </div>

      <SearchBar value={search} onChange={setSearch} onClear={() => setSearch('')} placeholder="Search notices..." />

      {urgent.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Bell size={14} className="text-red-500" />
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Urgent Notices</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {urgent.map(notice => (
              <NoticeCard key={notice.id} notice={notice} onClick={() => setSelected(notice)} />
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">All Notices ({regular.length})</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {regular.map(notice => (
            <NoticeCard key={notice.id} notice={notice} onClick={() => setSelected(notice)} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden"
            >
              <div className={cn('p-6', priorityColors[selected.priority])}>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <span className={cn('status-badge', priorityBadgeColors[selected.priority])}>{selected.priority}</span>
                  <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 transition-colors text-lg">✕</button>
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">{selected.title}</h2>
                <p className="text-xs text-gray-400 mb-4">{selected.postedBy} · {formatDate(selected.postedAt)}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{selected.body}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function NoticeCard({ notice, onClick }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn(
        'bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700/50 shadow-card cursor-pointer hover:shadow-card-hover transition-all',
        priorityColors[notice.priority]
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <span className={cn('status-badge text-xs', priorityBadgeColors[notice.priority])}>{notice.priority}</span>
      </div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2">{notice.title}</h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3 mb-3">{notice.body}</p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{notice.postedBy}</span>
        <span>{formatRelative(notice.postedAt)}</span>
      </div>
    </motion.div>
  )
}