require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const residentRoutes = require('./routes/residentRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const billRoutes = require('./routes/billRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const parkingRoutes = require('./routes/parkingRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const mlRoutes = require('./routes/mlRoutes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/residents', residentRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/bills', billRoutes);
app.use('/api/v1/visitors', visitorRoutes);
app.use('/api/v1/parking', parkingRoutes);
app.use('/api/v1/notices', noticeRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/chatbot', chatbotRoutes);
app.use('/api/v1/ml', mlRoutes);

// Health checks
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Society backend is running' });
});

app.get('/api/v1/health/db', async (req, res) => {
  try {
    const pool = require('./config/db');
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM residents');
    res.json({ status: 'OK', residentsCount: rows[0].total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'ERROR', message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
