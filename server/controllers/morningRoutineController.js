const db = require('../database/init');

// Get all morning routine tasks (optionally filter by date)
const getAll = (req, res) => {
  try {
    const { date } = req.query;
    let rows;
    if (date) {
      rows = db.prepare('SELECT * FROM morning_routine WHERE date = ? ORDER BY created_at ASC').all(date);
    } else {
      rows = db.prepare('SELECT * FROM morning_routine ORDER BY date DESC, created_at ASC').all();
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Create a new task
const create = (req, res) => {
  try {
    const { task_name, date, duration_minutes } = req.body;
    if (!task_name || !date) {
      return res.status(400).json({ success: false, error: 'task_name and date are required' });
    }
    const stmt = db.prepare(`
      INSERT INTO morning_routine (task_name, date, duration_minutes, is_completed, created_at, updated_at)
      VALUES (?, ?, ?, 0, datetime('now'), datetime('now'))
    `);
    const result = stmt.run(task_name, date, duration_minutes || null);
    const newTask = db.prepare('SELECT * FROM morning_routine WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: newTask });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update a task (toggle complete, update duration, etc.)
const update = (req, res) => {
  try {
    const { id } = req.params;
    const { task_name, is_completed, completed_at, duration_minutes } = req.body;

    const existing = db.prepare('SELECT * FROM morning_routine WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const stmt = db.prepare(`
      UPDATE morning_routine
      SET task_name = ?, is_completed = ?, completed_at = ?, duration_minutes = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(
      task_name !== undefined ? task_name : existing.task_name,
      is_completed !== undefined ? (is_completed ? 1 : 0) : existing.is_completed,
      completed_at !== undefined ? completed_at : existing.completed_at,
      duration_minutes !== undefined ? duration_minutes : existing.duration_minutes,
      id
    );
    const updated = db.prepare('SELECT * FROM morning_routine WHERE id = ?').get(id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Delete a task
const remove = (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM morning_routine WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    db.prepare('DELETE FROM morning_routine WHERE id = ?').run(id);
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getAll, create, update, remove };
