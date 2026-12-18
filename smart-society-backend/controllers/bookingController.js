const pool = require('../config/db');

// GET /api/v1/bookings?resident_id=
exports.getAll = async (req, res) => {
  try {
    const { resident_id } = req.query;
    let sql = `SELECT b.*, f.name AS facility_name, r.first_name, r.last_name
               FROM facility_bookings b
               JOIN facilities f ON b.facility_id = f.id
               JOIN residents r ON b.resident_id = r.id WHERE 1=1`;
    const params = [];
    if (resident_id) { sql += ` AND b.resident_id = ?`; params.push(resident_id); }
    sql += ` ORDER BY b.booking_date DESC`;

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/v1/bookings/facilities
exports.getFacilities = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM facilities WHERE is_active = 1`);
    res.json({ data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/v1/bookings
exports.create = async (req, res) => {
  try {
    const { facility_id, resident_id, booking_date, slot_time } = req.body;
    const [result] = await pool.query(
      `INSERT INTO facility_bookings (facility_id, resident_id, booking_date, slot_time, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [facility_id, resident_id, booking_date, slot_time]
    );
    res.status(201).json({ message: 'Booking created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/bookings/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query(`UPDATE facility_bookings SET status=? WHERE id=?`, [status, req.params.id]);
    res.json({ message: 'Booking status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
