import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, AlertTriangle, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Input, TextArea, Select } from '../components/ui/Input'
import Button from '../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITY } from '../constants'
import { useAuth } from '../context/AuthContext'
import { mlService } from '../services/mlService'
import toast from 'react-hot-toast'

export default function CreateComplaint() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState(null)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: { priority: 'medium', category: 'Water Supply', title: '', description: '' }
  })

  const titleValue = watch('title')
  const descValue = watch('description')

  // Real-time ML Prediction trigger
  useEffect(() => {
    const text = `${titleValue || ''} ${descValue || ''}`.trim()
    if (text.length < 12) {
      setAiSuggestion(null)
      return
    }

    const timer = setTimeout(async () => {
      setIsPredicting(true)
      try {
        const [catRes, prioRes] = await Promise.all([
          mlService.predictCategory(text),
          mlService.predictPriority(text),
        ])

        if (catRes?.category && prioRes?.priority) {
          // Map predicted category to dropdown options if needed
          let mappedCat = catRes.category
          if (mappedCat === 'Plumbing') mappedCat = 'Plumbing'
          else if (mappedCat === 'Electrical') mappedCat = 'Electricity'
          else if (mappedCat === 'Lift/Elevator') mappedCat = 'Lift / Elevator'
          else if (mappedCat === 'Cleanliness') mappedCat = 'Cleaning / Sanitation'
          else if (mappedCat === 'Noise & Disturbance') mappedCat = 'Noise Complaint'

          setAiSuggestion({
            category: mappedCat,
            categoryConfidence: catRes.confidence,
            priority: prioRes.priority.toLowerCase(),
            priorityConfidence: prioRes.confidence,
            slaHours: prioRes.sla_hours,
            model: catRes.model_used || 'ML Classifier',
          })
        }
      } catch (err) {
        console.warn('ML suggestion failed:', err)
      } finally {
        setIsPredicting(false)
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [titleValue, descValue])

  const applyAiSuggestions = () => {
    if (!aiSuggestion) return
    setValue('category', aiSuggestion.category, { shouldValidate: true })
    setValue('priority', aiSuggestion.priority, { shouldValidate: true })
    toast.success(`Applied AI prediction: ${aiSuggestion.category} (${aiSuggestion.priority.toUpperCase()})`)
  }

  const onSubmit = async (data) => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    toast.success('Complaint submitted successfully! ID: CMP-' + Math.floor(Math.random() * 9000 + 1000))
    navigate(-1)
    setLoading(false)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-display">Submit Complaint</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Describe your issue and our team will respond promptly</p>
        </div>
      </div>

      {/* AI Real-Time Assistant Banner */}
      {(isPredicting || aiSuggestion) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-primary-500/10 to-indigo-500/10 border border-purple-200 dark:border-purple-800 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center flex-shrink-0">
              {isPredicting ? <RefreshCw size={18} className="animate-spin" /> : <Sparkles size={18} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider">
                  AI Smart Classifier
                </span>
                {aiSuggestion && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-medium">
                    {aiSuggestion.categoryConfidence}% Confidence
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                {isPredicting
                  ? 'Analyzing issue text with NLP Machine Learning...'
                  : `Predicted Category: ${aiSuggestion.category} | Priority: ${aiSuggestion.priority.toUpperCase()} (SLA: ${aiSuggestion.slaHours}h)`}
              </p>
            </div>
          </div>
          {aiSuggestion && (
            <Button size="sm" onClick={applyAiSuggestions} leftIcon={<CheckCircle2 size={14} />}>
              Auto-Fill
            </Button>
          )}
        </motion.div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Complaint Details</CardTitle></CardHeader>
          <CardContent className="pt-0 space-y-4">
            <Input
              label="Complaint Title"
              required
              placeholder="Brief description of the issue (e.g., Water pipe leaking in kitchen)"
              error={errors.title?.message}
              {...register('title', { required: 'Title is required', minLength: { value: 6, message: 'At least 6 characters' } })}
            />
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Category"
                required
                error={errors.category?.message}
                {...register('category', { required: true })}
              >
                {COMPLAINT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Select
                label="Priority"
                required
                error={errors.priority?.message}
                {...register('priority', { required: true })}
              >
                {Object.values(COMPLAINT_PRIORITY).map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </Select>
            </div>
            <TextArea
              label="Detailed Description"
              required
              rows={4}
              placeholder="Please provide as much detail as possible — location, time of occurrence, symptoms..."
              error={errors.description?.message}
              {...register('description', { required: 'Description is required', minLength: { value: 15, message: 'At least 15 characters' } })}
            />
            <Input
              label="Location (Flat / Block / Area)"
              placeholder={`Your flat: ${currentUser?.apartment || 'A-101'}`}
              {...register('location')}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Attachments (Optional)</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center hover:border-primary-300 dark:hover:border-primary-700 transition-colors cursor-pointer">
              <Upload size={32} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Drop images here or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB each (max 5 files)</p>
              <input type="file" multiple accept="image/*" className="hidden" />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-400">
            For emergencies (fire, medical, crime), call <strong>security directly at 9876543210</strong> instead of filing a complaint.
          </p>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" loading={loading} leftIcon={<AlertTriangle size={16} />}>Submit Complaint</Button>
        </div>
      </form>
    </motion.div>
  )
}

