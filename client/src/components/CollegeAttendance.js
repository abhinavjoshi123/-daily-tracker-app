import React, { useState, useEffect, useCallback } from 'react';
import { collegeAttendanceAPI } from '../services/api';

const today = () => new Date().toISOString().split('T')[0];
const nowISO = () => new Date().toISOString();

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function formatHours(h) {
  if (h === null || h === undefined) return '—';
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

const TARGET_HOURS_PER_SESSION = 3; // standard 3-hour college session
const STATUS_COLORS = { present: 'badge-green', absent: 'badge-red', late: 'badge-yellow' };

export default function CollegeAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'history'
  const [selectedDate, setSelectedDate] = useState(today());

  // Form state
  const [subject, setSubject] = useState('');
  const [status, setStatus] = useState('present');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const date = activeTab === 'today' ? selectedDate : undefined;
      const res = await collegeAttendanceAPI.getAll(date);
      setRecords(res.data);
    } catch {
      setError('Could not load records. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [activeTab, selectedDate]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const checkIn = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await collegeAttendanceAPI.create({
        subject: subject || 'College',
        check_in: nowISO(),
        status,
        notes,
        date: selectedDate,
      });
      setRecords((prev) => [...prev, res.data]);
      setSubject('');
      setNotes('');
    } catch {
      setError('Failed to check in');
    } finally {
      setSaving(false);
    }
  };

  const checkOut = async (record) => {
    try {
      const checkOutTime = nowISO();
      const inTime = new Date(record.check_in);
      const outTime = new Date(checkOutTime);
      const total_hours = Math.round(((outTime - inTime) / 3600000) * 100) / 100;
      const res = await collegeAttendanceAPI.update(record.id, {
        check_out: checkOutTime,
        total_hours,
      });
      setRecords((prev) => prev.map((r) => (r.id === record.id ? res.data : r)));
    } catch {
      setError('Failed to check out');
    }
  };

  const deleteRecord = async (id) => {
    try {
      await collegeAttendanceAPI.delete(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setError('Failed to delete record');
    }
  };

  // Stats
  const presentRecords = records.filter((r) => r.status === 'present' || r.status === 'late');
  const totalHours = presentRecords.reduce((s, r) => s + (r.total_hours || 0), 0);
  const target = presentRecords.length * TARGET_HOURS_PER_SESSION;
  const attendancePct = records.length > 0
    ? Math.round((records.filter((r) => r.status === 'present' || r.status === 'late').length / records.length) * 100)
    : 0;

  return (
    <div className="fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
      <h2 className="section-title">🎓 College Attendance</h2>
      <p className="section-subtitle">Track your 3-hour college sessions and attendance.</p>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-value">{attendancePct}%</div>
          <div className="stat-label">Attendance rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{formatHours(totalHours)}</div>
          <div className="stat-label">Hours attended</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{target > 0 ? formatHours(target) : '—'}</div>
          <div className="stat-label">Target hours</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button className={`nav-tab ${activeTab === 'today' ? 'active' : ''}`} onClick={() => setActiveTab('today')}>
          📅 Today
        </button>
        <button className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
          📜 All Records
        </button>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#b91c1c', fontSize: 14 }}>
          {error}
        </div>
      )}

      {/* Date selector (today tab) */}
      {activeTab === 'today' && (
        <div className="card fade-in" style={{ marginBottom: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label className="label">Subject / Session</label>
              <input
                className="input"
                placeholder="e.g. Mathematics"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="absent">Absent</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="label">Notes (optional)</label>
            <input
              className="input"
              placeholder="e.g. discussed chapter 5"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button className="btn btn-primary" onClick={checkIn} disabled={saving}>
            {saving ? <span className="spinner" /> : '✅'} Check In
          </button>
        </div>
      )}

      {/* Records list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
      ) : records.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎓</div>
          <p>{activeTab === 'today' ? 'No sessions for this date. Click "Check In" to log one.' : 'No attendance records yet.'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {records.map((record) => (
            <div key={record.id} className="card" style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>
                      {record.subject || 'College'}
                    </span>
                    <span className={`badge ${STATUS_COLORS[record.status] || 'badge-blue'}`}>
                      {record.status}
                    </span>
                    {record.total_hours !== null && (
                      <span className="badge badge-purple">
                        {formatHours(record.total_hours)}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#64748b' }}>
                    <span>📅 {record.date}</span>
                    <span>🟢 In: {formatTime(record.check_in)}</span>
                    {record.check_out ? (
                      <span>🔴 Out: {formatTime(record.check_out)}</span>
                    ) : (
                      <span style={{ color: '#f59e0b' }}>⏳ In progress</span>
                    )}
                  </div>

                  {record.notes && (
                    <div style={{ marginTop: 4, fontSize: 13, color: '#94a3b8', fontStyle: 'italic' }}>
                      "{record.notes}"
                    </div>
                  )}

                  {/* 3-hour progress bar */}
                  {record.check_in && !record.check_out && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
                        Session progress (target: {TARGET_HOURS_PER_SESSION} hours)
                      </div>
                      <div className="progress-bar-bg">
                        <div
                          className="progress-bar-fill"
                          style={{
                            width: `${Math.min(((Date.now() - new Date(record.check_in)) / (TARGET_HOURS_PER_SESSION * 3600000)) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6, marginLeft: 10 }}>
                  {!record.check_out && record.status !== 'absent' && (
                    <button className="btn btn-success" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => checkOut(record)}>
                      Check Out
                    </button>
                  )}
                  <button
                    className="btn btn-danger"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => deleteRecord(record.id)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
