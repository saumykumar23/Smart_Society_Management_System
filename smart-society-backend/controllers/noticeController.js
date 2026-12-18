const pool = require('../config/db');

// GET /api/v1/notices
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT n.*, u.name AS posted_by_name
       FROM notices n JOIN users u ON n.posted_by = u.id
       ORDER BY n.created_at DESC`
    );
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/v1/notices
exports.create = async (req, res) => {
  try {
    const { title, content, priority } = req.body;
    const posted_by = req.user.id; // from JWT
    const [result] = await pool.query(
      `INSERT INTO notices (title, content, posted_by, priority) VALUES (?, ?, ?, ?)`,
      [title, content, posted_by, priority || 'normal']
    );
    res.status(201).json({ message: 'Notice posted', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/v1/notices/:id
exports.remove = async (req, res) => {
  try {
    await pool.query(`DELETE FROM notices WHERE id=?`, [req.params.id]);
    res.json({ message: 'Notice deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
