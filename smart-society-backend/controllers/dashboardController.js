const pool = require('../config/db');

// GET /api/v1/dashboard/admin
exports.getAdminStats = async (req, res) => {
  try {
    const [[{ totalResidents }]] = await pool.query(
      `SELECT COUNT(*) AS totalResidents FROM residents WHERE status='active'`
    );
    const [[{ totalVisitorsToday }]] = await pool.query(
      `SELECT COUNT(*) AS totalVisitorsToday FROM visitors WHERE DATE(entry_time) = CURDATE()`
    );
    const [[{ totalVisitors }]] = await pool.query(`SELECT COUNT(*) AS totalVisitors FROM visitors`);
    const [[{ openComplaints }]] = await pool.query(
      `SELECT COUNT(*) AS openComplaints FROM complaints WHERE status IN ('open','in_progress')`
    );
    const [[{ criticalComplaints }]] = await pool.query(
      `SELECT COUNT(*) AS criticalComplaints FROM complaints WHERE priority='critical' AND status NOT IN ('resolved','closed')`
    );
    const [[{ resolvedThisMonth }]] = await pool.query(
      `SELECT COUNT(*) AS resolvedThisMonth FROM complaints
       WHERE status='resolved' AND MONTH(resolved_at) = MONTH(CURDATE()) AND YEAR(resolved_at) = YEAR(CURDATE())`
    );
    const [[{ revenueCollected }]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS revenueCollected FROM bills WHERE status='paid'
       AND STR_TO_DATE(CONCAT(month,'-01'), '%Y-%m-%d') = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01')`
    );
    const [[{ totalBilled }]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS totalBilled FROM bills
       WHERE STR_TO_DATE(CONCAT(month,'-01'), '%Y-%m-%d') = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01')`
    );
    const [[{ occupiedSlots }]] = await pool.query(
      `SELECT COUNT(*) AS occupiedSlots FROM parking WHERE status='occupied'`
    );
    const [[{ totalSlots }]] = await pool.query(`SELECT COUNT(*) AS totalSlots FROM parking`);
    const [[{ elecUsage }]] = await pool.query(
      `SELECT COALESCE(SUM(electricity_kwh),0) AS elecUsage FROM utility_usage
       WHERE month = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m')`
    );
    const [[{ waterUsage }]] = await pool.query(
      `SELECT COALESCE(SUM(water_kl),0) AS waterUsage FROM utility_usage
       WHERE month = DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m')`
    );

    const collectionRate = totalBilled > 0 ? Math.round((revenueCollected / totalBilled) * 100) : 0;

    res.json({
      totalResidents,
      totalVisitors,
      totalVisitorsToday,
      openComplaints,
      criticalComplaints,
      resolvedThisMonth,
      revenueCollected,
      collectionRate,
      parkingOccupancy: totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0,
      occupiedSlots,
      totalSlots,
      electricityUsageKwh: Number(elecUsage),
      waterUsageKl: Number(waterUsage),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
