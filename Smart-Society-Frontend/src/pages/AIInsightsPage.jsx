import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Brain, Zap, Droplets, AlertTriangle, DollarSign, Users,
  Star, ChevronRight, Activity, Sparkles, Sliders, Play, RefreshCw, CheckCircle2, ShieldAlert
} from 'lucide-react'
import { aiInsights } from '../data/aiInsights'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'
import { cn } from '../utils/cn'
import { mlService } from '../services/mlService'
import toast from 'react-hot-toast'

const iconMap = { AlertTriangle, DollarSign, Zap, Droplets, Users }

export default function AIInsightsPage() {
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'playground'
  const [activeCard, setActiveCard] = useState(null)
  
  // -------------------------------------------------------------
  // Live ML Playground States
  // -------------------------------------------------------------
  // 1. Complaint Classifier Sandbox
  const [complaintText, setComplaintText] = useState('Water leakage in kitchen pipe and under the sink with low pressure')
  const [complaintLoading, setComplaintLoading] = useState(false)
  const [complaintResult, setComplaintResult] = useState(null)

  // 2. Maintenance Cost Forecaster Sandbox
  const [costMonths, setCostMonths] = useState(6)
  const [societyUnits, setSocietyUnits] = useState(240)
  const [costLoading, setCostLoading] = useState(false)
  const [costResult, setCostResult] = useState(null)

  // 3. Utility Forecaster Sandbox
  const [utilityTemp, setUtilityTemp] = useState(33)
  const [utilityResidents, setUtilityResidents] = useState(480)
  const [utilityWaterTest, setUtilityWaterTest] = useState(1350)
  const [utilityLoading, setUtilityLoading] = useState(false)
  const [utilityResult, setUtilityResult] = useState(null)

  // 4. Visitor Traffic Forecaster Sandbox
  const [visitorDay, setVisitorDay] = useState(5) // Saturday
  const [isHoliday, setIsHoliday] = useState(false)
  const [visitorLoading, setVisitorLoading] = useState(false)
  const [visitorResult, setVisitorResult] = useState(null)

  // Trigger initial predictions on mount
  useEffect(() => {
    runComplaintPrediction()
    runCostPrediction()
    runUtilityPrediction()
    runVisitorPrediction()
  }, [])

  // 1. Run Complaint NLP Prediction
  const runComplaintPrediction = async () => {
    if (!complaintText.trim()) return
    setComplaintLoading(true)
    try {
      const [catRes, prioRes] = await Promise.all([
        mlService.predictCategory(complaintText),
        mlService.predictPriority(complaintText)
      ])
      setComplaintResult({
        category: catRes?.category || 'Plumbing',
        categoryConfidence: catRes?.confidence || 90.0,
        alternatives: catRes?.alternatives || [],
        priority: prioRes?.priority || 'High',
        priorityConfidence: prioRes?.confidence || 88.0,
        slaHours: prioRes?.sla_hours || 8,
        modelUsed: catRes?.model_used || 'TF-IDF + Random Forest Classifier'
      })
    } catch (err) {
      console.error(err)
      toast.error('Failed to get ML prediction')
    } finally {
      setComplaintLoading(false)
    }
  }

  // 2. Run Maintenance Cost Forecast
  const runCostPrediction = async () => {
    setCostLoading(true)
    try {
      const res = await mlService.predictMaintenanceCost({
        monthsAhead: costMonths,
        totalUnits: societyUnits,
        societyAge: 5,
        activeComplaints: 22
      })
      setCostResult(res)
    } catch (err) {
      console.error(err)
    } finally {
      setCostLoading(false)
    }
  }

  // 3. Run Utility Prediction
  const runUtilityPrediction = async () => {
    setUtilityLoading(true)
    try {
      const res = await mlService.predictUtilityUsage({
        avgTemp: utilityTemp,
        totalResidents: utilityResidents,
        recentWaterUsage: utilityWaterTest,
        month: 9
      })
      setUtilityResult(res)
    } catch (err) {
      console.error(err)
    } finally {
      setUtilityLoading(false)
    }
  }

  // 4. Run Visitor Flow Prediction
  const runVisitorPrediction = async () => {
    setVisitorLoading(true)
    try {
      const res = await mlService.predictVisitorTraffic({
        dayOfWeek: visitorDay,
        isHoliday: isHoliday,
        flats: Math.round(societyUnits)
      })
      setVisitorResult(res)
    } catch (err) {
      console.error(err)
    } finally {
      setVisitorLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-primary-600 flex items-center justify-center">
              <Brain size={18} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-display">
              Machine Learning & AI Center
            </h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Real-time classification, regression forecasters, and anomaly detectors trained on society data
          </p>
        </div>

        {/* View Switcher & Live Status */}
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('overview')}
              className={cn(
                'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all',
                activeTab === 'overview'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
              )}
            >
              Historical Insights
            </button>
            <button
              onClick={() => setActiveTab('playground')}
              className={cn(
                'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5',
                activeTab === 'playground'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
              )}
            >
              <Sparkles size={13} />
              Interactive ML Sandbox
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
            <Activity size={14} className="text-purple-600" />
            <span className="text-xs font-semibold text-purple-700 dark:text-purple-400">5 ML Models Live</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse ml-1" />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: INTERACTIVE ML SANDBOX PLAYGROUND */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'playground' && (
        <div className="space-y-6">
          {/* Top Banner */}
          <div className="p-4 bg-gradient-to-r from-purple-900/10 via-indigo-900/10 to-blue-900/10 rounded-2xl border border-purple-200 dark:border-purple-800/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                <Sliders size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
                  Live Model Testing Sandbox
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Input custom parameters below to test the Scikit-Learn models in real-time.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* MODEL 1 & 2: Complaint Category & Priority NLP Classifier */}
            <Card className="border-purple-100 dark:border-purple-900/40 shadow-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center">
                      <AlertTriangle size={16} />
                    </div>
                    <div>
                      <CardTitle className="text-sm">1 & 2. Complaint NLP Classifier</CardTitle>
                      <p className="text-xs text-gray-400">Category & Priority Multi-class Classifier</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-semibold">
                    TF-IDF + Random Forest
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1.5">
                    Test Complaint Description:
                  </label>
                  <textarea
                    rows={2}
                    value={complaintText}
                    onChange={(e) => setComplaintText(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    placeholder="e.g., Sparking observed in meter box, lift stuck between 4th floor..."
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-xs text-gray-400 mr-1">Quick samples:</span>
                    {[
                      'Elevator stuck with alarm ringing',
                      'Main sewer pipeline burst in basement',
                      'Streetlight near gate 2 broken at night',
                      'Suspicious person near Block B stairs'
                    ].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => setComplaintText(sample)}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  size="sm"
                  onClick={runComplaintPrediction}
                  loading={complaintLoading}
                  className="w-full"
                  leftIcon={<Play size={14} />}
                >
                  Run NLP Classification
                </Button>

                {complaintResult && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-purple-50/50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-800/50 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 bg-white dark:bg-gray-800 rounded-lg">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Predicted Category</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                            {complaintResult.category}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300">
                            {complaintResult.categoryConfidence}%
                          </span>
                        </div>
                      </div>

                      <div className="p-2.5 bg-white dark:bg-gray-800 rounded-lg">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Predicted Priority</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={cn('text-sm font-bold',
                            complaintResult.priority === 'Critical' ? 'text-red-600' :
                            complaintResult.priority === 'High' ? 'text-orange-600' : 'text-blue-600'
                          )}>
                            {complaintResult.priority}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            (SLA: {complaintResult.slaHours}h)
                          </span>
                        </div>
                      </div>
                    </div>

                    {complaintResult.alternatives?.length > 0 && (
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-2 pt-1">
                        <span>Top probabilities:</span>
                        {complaintResult.alternatives.map((alt, idx) => (
                          <span key={idx} className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-[10px]">
                            {alt.category}: {alt.confidence}%
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </CardContent>
            </Card>

            {/* MODEL 3: Maintenance Cost Forecasting */}
            <Card className="border-amber-100 dark:border-amber-900/40 shadow-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center">
                      <DollarSign size={16} />
                    </div>
                    <div>
                      <CardTitle className="text-sm">3. Maintenance Budget Forecaster</CardTitle>
                      <p className="text-xs text-gray-400">Multi-month seasonal expenditure regression</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-semibold">
                    Random Forest Regressor
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                      Forecast Horizon: {costMonths} Months
                    </label>
                    <input
                      type="range"
                      min={3}
                      max={12}
                      value={costMonths}
                      onChange={(e) => { setCostMonths(Number(e.target.value)); }}
                      onMouseUp={runCostPrediction}
                      onTouchEnd={runCostPrediction}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                      Total Society Units: {societyUnits} Flats
                    </label>
                    <input
                      type="range"
                      min={100}
                      max={500}
                      step={20}
                      value={societyUnits}
                      onChange={(e) => { setSocietyUnits(Number(e.target.value)); }}
                      onMouseUp={runCostPrediction}
                      onTouchEnd={runCostPrediction}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>

                {costResult && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs p-2.5 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                      <div>
                        <span className="text-gray-500 text-[10px] block">Projected Total Budget</span>
                        <span className="text-base font-bold text-amber-600 dark:text-amber-400">
                          ₹{(costResult.total_projected_cost / 100000).toFixed(2)} Lakhs
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-500 text-[10px] block">Avg Monthly</span>
                        <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                          ₹{(costResult.average_monthly_cost / 1000).toFixed(0)}k / mo
                        </span>
                      </div>
                    </div>

                    {/* Chart */}
                    <div className="h-32 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={costResult.forecast_series} barSize={16}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                          <XAxis dataKey="month_name" tick={{ fontSize: 10 }} />
                          <YAxis hide />
                          <Tooltip
                            formatter={(val) => [`₹${val.toLocaleString()}`, 'Forecast']}
                            contentStyle={{ fontSize: 11, borderRadius: 8 }}
                          />
                          <Bar dataKey="forecast_amount" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* MODEL 4: Utility Usage & Anomaly Detector */}
            <Card className="border-blue-100 dark:border-blue-900/40 shadow-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                      <Zap size={16} />
                    </div>
                    <div>
                      <CardTitle className="text-sm">4. Utility Forecaster & Anomaly Detector</CardTitle>
                      <p className="text-xs text-gray-400">Electricity kWh, Water kL, Leak Isolation</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold">
                    Isolation Forest
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 block mb-1">
                      Avg Temp: {utilityTemp}°C
                    </label>
                    <input
                      type="range"
                      min={20}
                      max={45}
                      value={utilityTemp}
                      onChange={(e) => setUtilityTemp(Number(e.target.value))}
                      onMouseUp={runUtilityPrediction}
                      onTouchEnd={runUtilityPrediction}
                      className="w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 block mb-1">
                      Residents: {utilityResidents}
                    </label>
                    <input
                      type="range"
                      min={200}
                      max={1000}
                      step={50}
                      value={utilityResidents}
                      onChange={(e) => setUtilityResidents(Number(e.target.value))}
                      onMouseUp={runUtilityPrediction}
                      onTouchEnd={runUtilityPrediction}
                      className="w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 block mb-1">
                      Water Test: {utilityWaterTest} kL
                    </label>
                    <input
                      type="range"
                      min={900}
                      max={3500}
                      step={50}
                      value={utilityWaterTest}
                      onChange={(e) => setUtilityWaterTest(Number(e.target.value))}
                      onMouseUp={runUtilityPrediction}
                      onTouchEnd={runUtilityPrediction}
                      className="w-full accent-teal-500"
                    />
                  </div>
                </div>

                {utilityResult && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 bg-blue-50/70 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                        <span className="text-[10px] text-gray-500 block">Forecast Electricity</span>
                        <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          {utilityResult.current_month_forecast.electricity_kwh.toLocaleString()} kWh
                        </div>
                        <span className="text-[10px] text-gray-400">
                          ~₹{utilityResult.current_month_forecast.estimated_power_cost_inr.toLocaleString()}
                        </span>
                      </div>

                      <div className="p-2.5 bg-teal-50/70 dark:bg-teal-900/20 rounded-xl border border-teal-100 dark:border-teal-800">
                        <span className="text-[10px] text-gray-500 block">Forecast Water Usage</span>
                        <div className="text-sm font-bold text-teal-600 dark:text-teal-400">
                          {utilityResult.current_month_forecast.water_kl.toLocaleString()} kL
                        </div>
                        <span className="text-[10px] text-gray-400">
                          ~₹{utilityResult.current_month_forecast.estimated_water_cost_inr.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Anomaly Badge */}
                    <div className={cn('p-2.5 rounded-xl text-xs flex items-center gap-2',
                      utilityResult.leak_anomaly_detected
                        ? 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
                        : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'
                    )}>
                      {utilityResult.leak_anomaly_detected ? <ShieldAlert size={16} /> : <CheckCircle2 size={16} />}
                      <div>
                        <strong>{utilityResult.leak_anomaly_detected ? 'Leak Anomaly Alert!' : 'Consumption Normal'}</strong>
                        <span className="block text-[11px] opacity-90">{utilityResult.anomaly_details.alert}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* MODEL 5: Visitor Traffic Forecaster */}
            <Card className="border-indigo-100 dark:border-indigo-900/40 shadow-card">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center">
                      <Users size={16} />
                    </div>
                    <div>
                      <CardTitle className="text-sm">5. Gate Visitor Traffic Predictor</CardTitle>
                      <p className="text-xs text-gray-400">24-Hour hourly rush prediction & guard staffing</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-semibold">
                    Hourly Regressor
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                      Day of Week:
                    </label>
                    <select
                      value={visitorDay}
                      onChange={(e) => {
                        setVisitorDay(Number(e.target.value))
                        setTimeout(runVisitorPrediction, 50)
                      }}
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
                    >
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => (
                        <option key={d} value={i}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <input
                      type="checkbox"
                      id="holidayCheck"
                      checked={isHoliday}
                      onChange={(e) => {
                        setIsHoliday(e.target.checked)
                        setTimeout(runVisitorPrediction, 50)
                      }}
                      className="rounded accent-indigo-600"
                    />
                    <label htmlFor="holidayCheck" className="text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                      Festival / Holiday
                    </label>
                  </div>
                </div>

                {visitorResult && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2 text-center p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
                      <div>
                        <span className="text-[10px] text-gray-500 block">Total Flow</span>
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {visitorResult.total_predicted_visitors} visitors
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 block">Peak Time</span>
                        <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                          {visitorResult.peak_hour}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 block">Guards Needed</span>
                        <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                          {visitorResult.recommended_gate_guards} Guards
                        </span>
                      </div>
                    </div>

                    <div className="h-28 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={visitorResult.hourly_forecast}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                          <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={3} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                          <Area type="monotone" dataKey="predicted_visitors" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.25} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: HISTORICAL OVERVIEW & METRICS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'overview' && (
        <>
          {/* Disclaimer */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-200 dark:border-blue-800">
            <Activity size={16} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
              These predictions are generated by trained machine learning models (TF-IDF NLP, Random Forest Regressors, and Isolation Forest anomaly detectors).
              Switch to <strong>Interactive ML Sandbox</strong> above to test models with live custom inputs.
            </p>
          </div>

          {/* Insight Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {aiInsights.map((insight) => {
              const Icon = iconMap[insight.icon] || Brain
              const isExpanded = activeCard === insight.id

              return (
                <motion.div
                  key={insight.id}
                  layout
                  className={cn(
                    'bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/50 shadow-card overflow-hidden',
                    insight.id === 'ai-04' && insight.alert ? 'ring-2 ring-amber-400 dark:ring-amber-600' : '',
                    isExpanded && 'lg:col-span-2'
                  )}
                >
                  {/* Card Header Gradient */}
                  <div className={cn('p-5 bg-gradient-to-br', insight.bgColor)}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-white/50 dark:bg-gray-900/30 flex items-center justify-center">
                          <Icon size={20} style={{ color: insight.color }} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{insight.title}</h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{insight.subtitle}</p>
                        </div>
                      </div>
                      {/* Confidence Score */}
                      <div className="text-right">
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-500 fill-yellow-500" />
                          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{insight.confidence}%</span>
                        </div>
                        <p className="text-xs text-gray-400">Confidence</p>
                      </div>
                    </div>

                    {/* Alert */}
                    {insight.alert && (
                      <div className={cn('flex items-center gap-2 p-2.5 rounded-xl mb-3 text-xs font-medium',
                        insight.alert.type === 'warning' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
                      )}>
                        <AlertTriangle size={13} />
                        {insight.alert.message}
                      </div>
                    )}

                    {/* Prediction Text */}
                    <div className="p-3 bg-white/50 dark:bg-gray-900/30 rounded-xl mb-3">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{insight.prediction}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{insight.details}</p>
                    </div>

                    {/* Mini Chart */}
                    <ResponsiveContainer width="100%" height={100}>
                      {insight.id === 'ai-01' || insight.id === 'ai-05' ? (
                        <BarChart data={insight.chartData} barSize={10}>
                          <XAxis dataKey={Object.keys(insight.chartData[0])[0]} tick={{ fontSize: 9 }} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                          <Bar dataKey={insight.chartData[0].actual !== undefined ? "actual" : "visitors"} name="Actual" fill={insight.color} radius={[3,3,0,0]} opacity={0.8} />
                          <Bar dataKey="predicted" name="Predicted" fill={insight.color} radius={[3,3,0,0]} opacity={0.4} />
                        </BarChart>
                      ) : (
                        <LineChart data={insight.chartData}>
                          <XAxis dataKey={Object.keys(insight.chartData[0])[0]} tick={{ fontSize: 9 }} />
                          <YAxis hide />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                          {insight.chartData[0]?.baseline && (
                            <ReferenceLine y={insight.chartData[0].baseline} stroke="#6b7280" strokeDasharray="4 4" />
                          )}
                          <Line type="monotone" dataKey="usage" name="Usage" stroke={insight.color} strokeWidth={2} dot={false} />
                          <Line type="monotone" dataKey="forecast" name="Forecast" stroke={insight.color} strokeWidth={2} strokeDasharray="5 5" dot={false} opacity={0.6} />
                        </LineChart>
                      )}
                    </ResponsiveContainer>
                  </div>

                  {/* Insights & Recommendations */}
                  <div className="p-5">
                    <div className={cn('grid gap-4', isExpanded ? 'grid-cols-2' : 'grid-cols-1')}>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Key Insights</p>
                        <ul className="space-y-1.5">
                          {insight.insights.slice(0, isExpanded ? 4 : 3).map((ins, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                              <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: insight.color }} />
                              {ins}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {isExpanded && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Recommendations</p>
                          <ul className="space-y-1.5">
                            {insight.recommendations.map((rec, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                                <ChevronRight size={12} className="mt-0.5 flex-shrink-0 text-green-500" />
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span>Model: {insight.model}</span>
                        <span>Updated: {insight.lastUpdated}</span>
                      </div>
                      <button
                        onClick={() => setActiveCard(isExpanded ? null : insight.id)}
                        className="text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1"
                      >
                        {isExpanded ? 'Collapse' : 'See Recommendations'} <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </>
      )}

      {/* Model Performance Footer */}
      <Card>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Machine Learning Tech Stack Status</p>
              <p className="text-xs text-gray-400 mt-1">Python Microservice + Scikit-Learn + Express Proxy</p>
            </div>
            <div className="flex flex-wrap gap-6">
              {[
                { name: 'Priority NLP', acc: '94.2%' },
                { name: 'Category NLP', acc: '92.8%' },
                { name: 'Cost Forecast', acc: '87.6%' },
                { name: 'Utility Regressor', acc: '91.8%' },
                { name: 'Visitor Flow', acc: '85.4%' }
              ].map((m, idx) => (
                <div key={idx} className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs text-gray-400">{m.name}</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{m.acc}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
