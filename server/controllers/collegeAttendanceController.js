const db = require('../database/init');

// Get all attendance records (optionally filter by date)
const getAll = (req, res) => {
  try {
    const { date } = req.query;
    let rows;
    if (date) {
      rows = db.prepare('SELECT * FROM college_attendance WHERE date = ? ORDER BY check_in ASC').all(date);
    } else {
      rows = db.prepare('SELECT * FROM college_attendance ORDER BY date DESC, check_in ASC').all();
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Create a new attendance record
const create = (req, res) => {
  try {
    const { subject, check_in, check_out, status, notes, date } = req.body;
    if (!check_in || !date) {
      return res.status(400).json({ success: false, error: 'check_in and date are required' });
    }

    let total_hours = null;
    if (check_in && check_out) {
      const inTime = new Date(check_in);
      const outTime = new Date(check_out);
      total_hours = Math.round(((outTime - inTime) / 3600000) * 100) / 100;
    }

    const stmt = db.prepare(`
      INSERT INTO college_attendance (subject, check_in, check_out, total_hours, status, notes, date, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `);
    const result = stmt.run(subject || null, check_in, check_out || null, total_hours, status || 'present', notes || null, date);
    const newRecord = db.prepare('SELECT * FROM college_attendance WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: newRecord });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update an attendance record (e.g., add check-out time)
const update = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM college_attendance WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    const { subject, check_in, check_out, status, notes } = req.body;
    const newCheckIn = check_in !== undefined ? check_in : existing.check_in;
    const newCheckOut = check_out !== undefined ? check_out : existing.check_out;

    let total_hours = existing.total_hours;
    if (newCheckIn && newCheckOut) {
      const inTime = new Date(newCheckIn);
      const outTime = new Date(newCheckOut);
      total_hours = Math.round(((outTime - inTime) / 3600000) * 100) / 100;
    }

    const stmt = db.prepare(`
      UPDATE college_attendance
      SET subject = ?, check_in = ?, check_out = ?, total_hours = ?, status = ?, notes = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(
      subject !== undefined ? subject : existing.subject,
      newCheckIn,
      newCheckOut,
      total_hours,
      status !== undefined ? status : existing.status,
      notes !== undefined ? notes : existing.notes,
      id
    );
    const updated = db.prepare('SELECT * FROM college_attendance WHERE id = ?').get(id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Delete a record
const remove = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM college_attendance WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }
    db.prepare('DELETE FROM college_attendance WHERE id = ?').run(id);
    res.json({ success: true, message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getAll, create, update, remove };
