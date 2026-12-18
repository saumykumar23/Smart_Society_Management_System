const pool = require('../config/db');

// GET /api/v1/bills?resident_id=&status=
exports.getAll = async (req, res) => {
  try {
    const { resident_id, status } = req.query;
    let sql = `SELECT b.*, r.first_name, r.last_name, r.apartment
               FROM bills b JOIN residents r ON b.resident_id = r.id WHERE 1=1`;
    const params = [];
    if (resident_id) { sql += ` AND b.resident_id = ?`; params.push(resident_id); }
    if (status) { sql += ` AND b.status = ?`; params.push(status); }
    sql += ` ORDER BY b.due_date DESC`;

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/bills/:id/pay
exports.markPaid = async (req, res) => {
  try {
    const { payment_method } = req.body;
    await pool.query(
      `UPDATE bills SET status='paid', paid_at=NOW(), payment_method=? WHERE id=?`,
      [payment_method || 'UPI', req.params.id]
    );
    res.json({ message: 'Bill marked as paid' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
