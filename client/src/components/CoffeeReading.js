import React, { useState, useEffect, useCallback } from 'react';
import { coffeeReadingAPI } from '../services/api';

const today = () => new Date().toISOString().split('T')[0];
const nowISO = () => new Date().toISOString();

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const INITIAL_COFFEE = { quantity_cups: 1, coffee_type: 'Black', notes: '' };
const INITIAL_READING = { book_title: '', pages_read: '', duration_minutes: '', notes: '' };

export default function CoffeeReading() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('log'); // 'log' | 'history'
  const [entryType, setEntryType] = useState('coffee'); // 'coffee' | 'reading'
  const [coffeeForm, setCoffeeForm] = useState(INITIAL_COFFEE);
  const [readingForm, setReadingForm] = useState(INITIAL_READING);
  const [filterDate, setFilterDate] = useState('');
  const [saving, setSaving] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = filterDate ? { date: filterDate } : {};
      const res = await coffeeReadingAPI.getAll(params);
      setEntries(res.data);
    } catch {
      setError('Could not load entries. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [filterDate]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const logCoffee = async () => {
    if (!coffeeForm.quantity_cups) return;
    setSaving(true);
    setError('');
    try {
      const res = await coffeeReadingAPI.create({
        type: 'coffee',
        quantity_cups: parseFloat(coffeeForm.quantity_cups),
        coffee_type: coffeeForm.coffee_type,
        notes: coffeeForm.notes,
        logged_at: nowISO(),
        date: today(),
      });
      setEntries((prev) => [res.data, ...prev]);
      setCoffeeForm(INITIAL_COFFEE);
      setActiveTab('history');
    } catch {
      setError('Failed to log coffee');
    } finally {
      setSaving(false);
    }
  };

  const logReading = async () => {
    if (!readingForm.book_title) return;
    setSaving(true);
    setError('');
    try {
      const res = await coffeeReadingAPI.create({
        type: 'reading',
        book_title: readingForm.book_title,
        pages_read: readingForm.pages_read ? parseInt(readingForm.pages_read) : null,
        duration_minutes: readingForm.duration_minutes ? parseInt(readingForm.duration_minutes) : null,
        notes: readingForm.notes,
        logged_at: nowISO(),
        date: today(),
      });
      setEntries((prev) => [res.data, ...prev]);
      setReadingForm(INITIAL_READING);
      setActiveTab('history');
    } catch {
      setError('Failed to log reading session');
    } finally {
      setSaving(false);
    }
  };

  const deleteEntry = async (id) => {
    try {
      await coffeeReadingAPI.delete(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch {
      setError('Failed to delete entry');
    }
  };

  // Stats
  const totalCoffee = entries.filter((e) => e.type === 'coffee').reduce((s, e) => s + (e.quantity_cups || 0), 0);
  const totalReadingMin = entries.filter((e) => e.type === 'reading').reduce((s, e) => s + (e.duration_minutes || 0), 0);
  const totalPages = entries.filter((e) => e.type === 'reading').reduce((s, e) => s + (e.pages_read || 0), 0);

  return (
    <div className="fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
      <h2 className="section-title">☕ Coffee &amp; Reading</h2>
      <p className="section-subtitle">Log your coffee breaks and reading sessions.</p>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-value">☕ {totalCoffee.toFixed(1)}</div>
          <div className="stat-label">Cups logged</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">📖 {Math.round(totalReadingMin / 60 * 10) / 10}h</div>
          <div className="stat-label">Reading time</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">📄 {totalPages}</div>
          <div className="stat-label">Pages read</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button className={`nav-tab ${activeTab === 'log' ? 'active' : ''}`} onClick={() => setActiveTab('log')}>
          + Log New
        </button>
        <button className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
          📜 History ({entries.length})
        </button>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#b91c1c', fontSize: 14 }}>
          {error}
        </div>
      )}

      {/* Log form */}
      {activeTab === 'log' && (
        <div className="card fade-in">
          {/* Type toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <button
              className={`btn ${entryType === 'coffee' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setEntryType('coffee')}
            >
              ☕ Coffee
            </button>
            <button
              className={`btn ${entryType === 'reading' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setEntryType('reading')}
            >
              📖 Reading
            </button>
          </div>

          {entryType === 'coffee' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label">Cups</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  className="input"
                  value={coffeeForm.quantity_cups}
                  onChange={(e) => setCoffeeForm({ ...coffeeForm, quantity_cups: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Coffee Type</label>
                <select
                  className="input"
                  value={coffeeForm.coffee_type}
                  onChange={(e) => setCoffeeForm({ ...coffeeForm, coffee_type: e.target.value })}
                >
                  {['Black', 'Latte', 'Cappuccino', 'Espresso', 'Cold Brew', 'Americano', 'Other'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Notes (optional)</label>
                <input
                  className="input"
                  placeholder="e.g. morning boost"
                  value={coffeeForm.notes}
                  onChange={(e) => setCoffeeForm({ ...coffeeForm, notes: e.target.value })}
                />
              </div>
              <button className="btn btn-primary" onClick={logCoffee} disabled={saving}>
                {saving ? <span className="spinner" /> : '☕'} Log Coffee
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label">Book Title *</label>
                <input
                  className="input"
                  placeholder="e.g. Atomic Habits"
                  value={readingForm.book_title}
                  onChange={(e) => setReadingForm({ ...readingForm, book_title: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Pages Read</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    placeholder="e.g. 25"
                    value={readingForm.pages_read}
                    onChange={(e) => setReadingForm({ ...readingForm, pages_read: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Duration (minutes)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    placeholder="e.g. 30"
                    value={readingForm.duration_minutes}
                    onChange={(e) => setReadingForm({ ...readingForm, duration_minutes: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label">Notes (optional)</label>
                <input
                  className="input"
                  placeholder="e.g. finished chapter 3"
                  value={readingForm.notes}
                  onChange={(e) => setReadingForm({ ...readingForm, notes: e.target.value })}
                />
              </div>
              <button className="btn btn-primary" onClick={logReading} disabled={saving || !readingForm.book_title}>
                {saving ? <span className="spinner" /> : '📖'} Log Reading Session
              </button>
            </div>
          )}
        </div>
      )}

      {/* History */}
      {activeTab === 'history' && (
        <div className="fade-in">
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
            {filterDate && (
              <button className="btn btn-secondary" onClick={() => setFilterDate('')}>
                Clear filter
              </button>
            )}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
          ) : entries.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <p>No entries yet. Log your first coffee or reading session!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {entries.map((entry) => (
                <div key={entry.id} className="card" style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 18 }}>{entry.type === 'coffee' ? '☕' : '📖'}</span>
                        <span style={{ fontWeight: 600, fontSize: 15 }}>
                          {entry.type === 'coffee'
                            ? `${entry.quantity_cups} cup${entry.quantity_cups !== 1 ? 's' : ''} – ${entry.coffee_type}`
                            : entry.book_title}
                        </span>
                        <span className={`badge ${entry.type === 'coffee' ? 'badge-yellow' : 'badge-blue'}`}>
                          {entry.type}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>
                        {formatDate(entry.logged_at)} at {formatTime(entry.logged_at)}
                      </div>
                      {entry.type === 'reading' && (
                        <div style={{ marginTop: 4, fontSize: 13, color: '#64748b' }}>
                          {entry.pages_read > 0 && `${entry.pages_read} pages`}
                          {entry.pages_read > 0 && entry.duration_minutes > 0 && ' · '}
                          {entry.duration_minutes > 0 && `${entry.duration_minutes} min`}
                        </div>
                      )}
                      {entry.notes && (
                        <div style={{ marginTop: 4, fontSize: 13, color: '#64748b', fontStyle: 'italic' }}>
                          "{entry.notes}"
                        </div>
                      )}
                    </div>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '4px 10px', fontSize: 12, marginLeft: 8 }}
                      onClick={() => deleteEntry(entry.id)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
