const pool = require('../config/db');

// GET /api/v1/parking
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, r.first_name, r.last_name
       FROM parking p LEFT JOIN residents r ON p.resident_id = r.id
       ORDER BY p.slot_no ASC`
    );
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/parking/:id/assign
exports.assign = async (req, res) => {
  try {
    const { resident_id, vehicle_no, vehicle_type } = req.body;
    await pool.query(
      `UPDATE parking SET resident_id=?, vehicle_no=?, vehicle_type=?, status='occupied' WHERE id=?`,
      [resident_id, vehicle_no, vehicle_type || 'car', req.params.id]
    );
    res.json({ message: 'Parking slot assigned' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/parking/:id/vacate
exports.vacate = async (req, res) => {
  try {
    await pool.query(
      `UPDATE parking SET resident_id=NULL, vehicle_no=NULL, status='vacant' WHERE id=?`,
      [req.params.id]
    );
    res.json({ message: 'Parking slot vacated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
