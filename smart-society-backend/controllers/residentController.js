const pool = require('../config/db');

// GET /api/v1/residents?search=&status=
exports.getAll = async (req, res) => {
  try {
    const { search, status } = req.query;
    let sql = `SELECT r.*, u.email FROM residents r JOIN users u ON r.user_id = u.id WHERE 1=1`;
    const params = [];

    if (search) {
      sql += ` AND (r.first_name LIKE ? OR r.last_name LIKE ? OR r.apartment LIKE ? OR u.email LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }
    if (status) {
      sql += ` AND r.status = ?`;
      params.push(status);
    }
    sql += ` ORDER BY r.id DESC`;

    const [rows] = await pool.query(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/v1/residents/:id
exports.getById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, u.email FROM residents r JOIN users u ON r.user_id = u.id WHERE r.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Resident not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/v1/residents/:id
exports.update = async (req, res) => {
  try {
    const { first_name, last_name, phone, occupation, status } = req.body;
    await pool.query(
      `UPDATE residents SET first_name=?, last_name=?, phone=?, occupation=?, status=? WHERE id=?`,
      [first_name, last_name, phone, occupation, status, req.params.id]
    );
    res.json({ message: 'Resident updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/v1/residents/:id
exports.remove = async (req, res) => {
  try {
    await pool.query(`DELETE FROM residents WHERE id=?`, [req.params.id]);
    res.json({ message: 'Resident deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
