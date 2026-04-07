const db = require('../database/init');

// Get all coffee/reading entries (optionally filter by date or type)
const getAll = (req, res) => {
  try {
    const { date, type } = req.query;
    let query = 'SELECT * FROM coffee_reading WHERE 1=1';
    const params = [];
    if (date) { query += ' AND date = ?'; params.push(date); }
    if (type) { query += ' AND type = ?'; params.push(type); }
    query += ' ORDER BY logged_at DESC';
    const rows = db.prepare(query).all(...params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Create a new entry
const create = (req, res) => {
  try {
    const { type, quantity_cups, coffee_type, book_title, pages_read, duration_minutes, notes, logged_at, date } = req.body;
    if (!type || !date || !logged_at) {
      return res.status(400).json({ success: false, error: 'type, date, and logged_at are required' });
    }
    if (!['coffee', 'reading'].includes(type)) {
      return res.status(400).json({ success: false, error: 'type must be "coffee" or "reading"' });
    }
    const stmt = db.prepare(`
      INSERT INTO coffee_reading (type, quantity_cups, coffee_type, book_title, pages_read, duration_minutes, notes, logged_at, date, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `);
    const result = stmt.run(type, quantity_cups || null, coffee_type || null, book_title || null, pages_read || null, duration_minutes || null, notes || null, logged_at, date);
    const newEntry = db.prepare('SELECT * FROM coffee_reading WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: newEntry });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update an entry
const update = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM coffee_reading WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Entry not found' });
    }
    const { quantity_cups, coffee_type, book_title, pages_read, duration_minutes, notes, logged_at } = req.body;
    const stmt = db.prepare(`
      UPDATE coffee_reading
      SET quantity_cups = ?, coffee_type = ?, book_title = ?, pages_read = ?, duration_minutes = ?, notes = ?, logged_at = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(
      quantity_cups !== undefined ? quantity_cups : existing.quantity_cups,
      coffee_type !== undefined ? coffee_type : existing.coffee_type,
      book_title !== undefined ? book_title : existing.book_title,
      pages_read !== undefined ? pages_read : existing.pages_read,
      duration_minutes !== undefined ? duration_minutes : existing.duration_minutes,
      notes !== undefined ? notes : existing.notes,
      logged_at !== undefined ? logged_at : existing.logged_at,
      id
    );
    const updated = db.prepare('SELECT * FROM coffee_reading WHERE id = ?').get(id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Delete an entry
const remove = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM coffee_reading WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Entry not found' });
    }
    db.prepare('DELETE FROM coffee_reading WHERE id = ?').run(id);
    res.json({ success: true, message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getAll, create, update, remove };
