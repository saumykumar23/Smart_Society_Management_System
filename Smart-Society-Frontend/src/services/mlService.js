import api from './api'

export const mlService = {
  // Predict complaint category given text/description
  predictCategory: async (text) => {
    return await api.post('/ml/complaint-category', { text })
  },

  // Predict complaint priority and SLA
  predictPriority: async (text) => {
    return await api.post('/ml/complaint-priority', { text })
  },

  // Predict maintenance budget & seasonal cost breakdown
  predictMaintenanceCost: async (params = {}) => {
    return await api.post('/ml/maintenance-cost', {
      months_ahead: params.monthsAhead || 6,
      total_units: params.totalUnits || 240,
      society_age: params.societyAge || 5,
      active_complaints: params.activeComplaints || 25,
      ...params,
    })
  },

  // Predict electricity & water usage with anomaly detection
  predictUtilityUsage: async (params = {}) => {
    return await api.post('/ml/utility-usage', {
      month: params.month || 9,
      avg_temp_c: params.avgTemp || 32,
      total_residents: params.totalResidents || 480,
      occupancy_rate: params.occupancyRate || 0.92,
      recent_water_usage: params.recentWaterUsage || 1150,
      ...params,
    })
  },

  // Predict visitor traffic volume and staffing
  predictVisitorTraffic: async (params = {}) => {
    return await api.post('/ml/visitor-traffic', {
      society_flats: params.flats || 250,
      day_of_week: params.dayOfWeek !== undefined ? params.dayOfWeek : 5,
      is_holiday: params.isHoliday || false,
      ...params,
    })
  },

  // Get active ML models status & insights summary
  getInsightsSummary: async () => {
    return await api.get('/ml/insights/summary')
  },
}

export default mlService

