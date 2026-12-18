const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../config/db');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Retry wrapper — handles temporary Gemini server overload (503 errors)
async function generateWithRetry(model, prompt, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await model.generateContent(prompt);
    } catch (err) {
      if (err.status === 503 && i < retries - 1) {
        await new Promise(r => setTimeout(r, 1500 * (i + 1))); // wait before retry
        continue;
      }
      throw err;
    }
  }
}

// ============================================================
// RESIDENT CHATBOT — retrieves only the logged-in resident's own data
// ============================================================
exports.residentChat = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id; // from JWT

    // Find the resident record linked to this user
    const [residentRows] = await pool.query(
      `SELECT * FROM residents WHERE user_id = ?`, [userId]
    );
    if (residentRows.length === 0) {
      return res.status(404).json({ message: 'Resident profile not found' });
    }
    const resident = residentRows[0];

    // Retrieve relevant data for this resident (RAG retrieval step)
    const [complaints] = await pool.query(
      `SELECT title, category, priority, status, created_at FROM complaints 
       WHERE resident_id = ? ORDER BY created_at DESC LIMIT 5`, [resident.id]
    );
    const [bills] = await pool.query(
      `SELECT month, amount, status, due_date FROM bills 
       WHERE resident_id = ? ORDER BY due_date DESC LIMIT 5`, [resident.id]
    );
    const [notices] = await pool.query(
      `SELECT title, content, priority, created_at FROM notices 
       ORDER BY created_at DESC LIMIT 5`
    );

    // Build context for the LLM
    const context = `
You are a helpful assistant for a resident of "Sunrise Heights Society".
Resident: ${resident.first_name} ${resident.last_name}, Apartment: ${resident.apartment}

Their recent complaints:
${complaints.map(c => `- [${c.status}] ${c.title} (${c.category}, ${c.priority} priority, raised ${c.created_at})`).join('\n') || 'No complaints found.'}

Their recent maintenance bills:
${bills.map(b => `- ${b.month}: ₹${b.amount} (${b.status}, due ${b.due_date})`).join('\n') || 'No bills found.'}

Recent society notices:
${notices.map(n => `- [${n.priority}] ${n.title}: ${n.content}`).join('\n') || 'No notices found.'}

Answer the resident's question using ONLY the information above. If the answer isn't in the data, say you don't have that information. Be concise and friendly.
`;

    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
    const result = await generateWithRetry(model, `${context}\n\nResident's question: ${message}`);
    const answer = result.response.text();

    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Chatbot error', error: err.message });
  }
};

// ============================================================
// ADMIN CHATBOT — retrieves society-wide aggregate data
// ============================================================
exports.adminChat = async (req, res) => {
  try {
    const { message } = req.body;

    const [[stats]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM residents WHERE status='active') AS totalResidents,
        (SELECT COUNT(*) FROM complaints WHERE status IN ('open','in_progress')) AS openComplaints,
        (SELECT COUNT(*) FROM complaints WHERE priority='critical' AND status NOT IN ('resolved','closed')) AS criticalComplaints,
        (SELECT COALESCE(SUM(amount),0) FROM bills WHERE status='paid') AS totalRevenue,
        (SELECT COALESCE(SUM(amount),0) FROM bills WHERE status IN ('unpaid','overdue')) AS totalPending,
        (SELECT COUNT(*) FROM parking WHERE status='occupied') AS occupiedSlots,
        (SELECT COUNT(*) FROM parking) AS totalSlots
    `);

    const [recentComplaints] = await pool.query(
      `SELECT title, category, priority, status FROM complaints ORDER BY created_at DESC LIMIT 10`
    );

    const context = `
You are an assistant for the admin of "Sunrise Heights Society" management system.

Society statistics:
- Total active residents: ${stats.totalResidents}
- Open complaints: ${stats.openComplaints} (${stats.criticalComplaints} critical)
- Total revenue collected: ₹${stats.totalRevenue}
- Total pending dues: ₹${stats.totalPending}
- Parking occupancy: ${stats.occupiedSlots}/${stats.totalSlots} slots

Recent complaints:
${recentComplaints.map(c => `- [${c.status}] ${c.title} (${c.category}, ${c.priority})`).join('\n')}

Answer the admin's question using ONLY the information above. If the answer isn't in the data, say you don't have that information. Be concise and professional.
`;

    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
    const result = await generateWithRetry(model, `${context}\n\nAdmin's question: ${message}`);
    const answer = result.response.text();

    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Chatbot error', error: err.message });
  }
};