const pool = require('../config/db');

// GET /api/v1/visitors?resident_id=
exports.getAll = async (req, res) => {
  try {
    const { resident_id } = req.query;
    let sql = `SELECT v.*, r.first_name, r.last_name, r.apartment
               FROM visitors v JOIN residents r ON v.resident_id = r.id WHERE 1=1`;
    const params = [];
    if (resident_id) { sql += ` AND v.resident_id = ?`; params.push(resident_id); }
    sql += ` ORDER BY v.entry_time DESC LIMIT 200`;

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/v1/visitors
exports.create = async (req, res) => {
  try {
    const { name, phone, purpose, resident_id, vehicle_no } = req.body;
    const [result] = await pool.query(
      `INSERT INTO visitors (name, phone, purpose, resident_id, vehicle_no, entry_time)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [name, phone, purpose, resident_id, vehicle_no || null]
    );
    res.status(201).json({ message: 'Visitor entry logged', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/visitors/:id/exit
exports.markExit = async (req, res) => {
  try {
    await pool.query(`UPDATE visitors SET exit_time = NOW() WHERE id=?`, [req.params.id]);
    res.json({ message: 'Visitor exit recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
