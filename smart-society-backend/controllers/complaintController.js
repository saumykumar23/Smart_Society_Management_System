const pool = require('../config/db');

// GET /api/v1/complaints?status=&priority=&category=
exports.getAll = async (req, res) => {
  try {
    const { status, priority, category } = req.query;
    let sql = `SELECT c.*, r.first_name, r.last_name, r.apartment
               FROM complaints c JOIN residents r ON c.resident_id = r.id WHERE 1=1`;
    const params = [];
    if (status) { sql += ` AND c.status = ?`; params.push(status); }
    if (priority) { sql += ` AND c.priority = ?`; params.push(priority); }
    if (category) { sql += ` AND c.category = ?`; params.push(category); }
    sql += ` ORDER BY c.created_at DESC`;

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/v1/complaints/:id
exports.getById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, r.first_name, r.last_name, r.apartment
       FROM complaints c JOIN residents r ON c.resident_id = r.id WHERE c.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Complaint not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/v1/complaints
exports.create = async (req, res) => {
  try {
    const { resident_id, category, priority, title, description } = req.body;
    const [result] = await pool.query(
      `INSERT INTO complaints (resident_id, category, priority, title, description, status)
       VALUES (?, ?, ?, ?, ?, 'open')`,
      [resident_id, category, priority || 'medium', title, description]
    );
    res.status(201).json({ message: 'Complaint created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/complaints/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const resolvedAt = (status === 'resolved' || status === 'closed') ? new Date() : null;
    await pool.query(
      `UPDATE complaints SET status=?, resolved_at=? WHERE id=?`,
      [status, resolvedAt, req.params.id]
    );
    res.json({ message: 'Complaint status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
