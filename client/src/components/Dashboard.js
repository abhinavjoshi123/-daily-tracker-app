import React, { useState, useEffect } from 'react';
import { morningRoutineAPI, coffeeReadingAPI, collegeAttendanceAPI } from '../services/api';

const today = () => new Date().toISOString().split('T')[0];

function StatCard({ icon, label, value, color }) {
  return (
    <div
      className="card"
      style={{
        textAlign: 'center',
        borderTop: `4px solid ${color}`,
        padding: '20px 16px',
      }}
    >
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: '#1e293b' }}>{value}</div>
      <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [date] = useState(today());
  const [routineTasks, setRoutineTasks] = useState([]);
  const [coffeeEntries, setCoffeeEntries] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverOk, setServerOk] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [r, c, a] = await Promise.all([
          morningRoutineAPI.getAll(date),
          coffeeReadingAPI.getAll({ date }),
          collegeAttendanceAPI.getAll(date),
        ]);
        setRoutineTasks(r.data);
        setCoffeeEntries(c.data);
        setAttendanceRecords(a.data);
        setServerOk(true);
      } catch {
        setServerOk(false);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [date]);

  // Morning routine stats
  const routineTotal = routineTasks.length;
  const routineDone = routineTasks.filter((t) => t.is_completed).length;
  const routineProgress = routineTotal > 0 ? Math.round((routineDone / routineTotal) * 100) : 0;

  // Coffee stats
  const coffeeCount = coffeeEntries.filter((e) => e.type === 'coffee').reduce((s, e) => s + (e.quantity_cups || 0), 0);
  const readingSessions = coffeeEntries.filter((e) => e.type === 'reading').length;
  const readingMin = coffeeEntries.filter((e) => e.type === 'reading').reduce((s, e) => s + (e.duration_minutes || 0), 0);

  // Attendance stats
  const attendanceHours = attendanceRecords.reduce((s, r) => s + (r.total_hours || 0), 0);
  const attendanceTarget = 3; // target hours per day (matches CollegeAttendance.js)
  const attendancePct = Math.min(Math.round((attendanceHours / attendanceTarget) * 100), 100);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28, textAlign: 'center' }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', margin: '0 0 6px 0' }}>
          📊 Daily Dashboard
        </h1>
        <p style={{ color: '#64748b', fontSize: 15, margin: 0 }}>{formattedDate}</p>
      </div>

      {/* Server warning */}
      {serverOk === false && (
        <div style={{
          background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10,
          padding: '14px 16px', marginBottom: 24, color: '#92400e', fontSize: 14,
        }}>
          ⚠️ <strong>Server not reachable.</strong> Make sure the Node.js backend is running.
          <code style={{ marginLeft: 8, background: '#fef3c7', padding: '2px 6px', borderRadius: 4 }}>
            cd server &amp;&amp; npm start
          </code>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
      ) : (
        <>
          {/* Overview cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
            <StatCard icon="🌅" label="Routine tasks done" value={`${routineDone}/${routineTotal}`} color="#6366f1" />
            <StatCard icon="☕" label="Cups of coffee" value={coffeeCount.toFixed(1)} color="#f59e0b" />
            <StatCard icon="📖" label="Reading sessions" value={readingSessions} color="#10b981" />
            <StatCard icon="🎓" label="Hours at college" value={attendanceHours.toFixed(1) + 'h'} color="#3b82f6" />
          </div>

          {/* Progress section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>

            {/* Morning Routine progress */}
            <div className="card">
              <h3 style={{ margin: '0 0 12px 0', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                🌅 Morning Routine
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>{routineDone} of {routineTotal} completed</span>
                <span style={{ fontWeight: 700, color: '#6366f1' }}>{routineProgress}%</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${routineProgress}%` }} />
              </div>
              {routineTotal === 0 && (
                <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 8 }}>No tasks added today.</p>
              )}
              {routineTotal > 0 && routineDone === routineTotal && (
                <p style={{ fontSize: 13, color: '#16a34a', marginTop: 8, fontWeight: 500 }}>
                  🎉 All tasks completed!
                </p>
              )}
            </div>

            {/* Coffee & Reading */}
            <div className="card">
              <h3 style={{ margin: '0 0 12px 0', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                ☕ Coffee &amp; Reading
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>☕ Coffee consumed</span>
                  <span style={{ fontWeight: 600 }}>{coffeeCount} cups</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>📖 Reading sessions</span>
                  <span style={{ fontWeight: 600 }}>{readingSessions}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>⏱ Total reading time</span>
                  <span style={{ fontWeight: 600 }}>
                    {readingMin >= 60
                      ? `${Math.floor(readingMin / 60)}h ${readingMin % 60}m`
                      : `${readingMin}m`}
                  </span>
                </div>
              </div>
            </div>

            {/* College Attendance */}
            <div className="card">
              <h3 style={{ margin: '0 0 12px 0', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                🎓 College Attendance
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>{attendanceHours.toFixed(1)}h of {attendanceTarget}h target</span>
                <span style={{ fontWeight: 700, color: '#3b82f6' }}>{attendancePct}%</span>
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${attendancePct}%`,
                    background: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                  }}
                />
              </div>
              {attendanceRecords.length === 0 ? (
                <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 8 }}>No sessions logged today.</p>
              ) : attendancePct >= 100 ? (
                <p style={{ fontSize: 13, color: '#16a34a', marginTop: 8, fontWeight: 500 }}>
                  🎉 Daily target reached!
                </p>
              ) : null}
            </div>
          </div>

          {/* Today's tasks quick view */}
          {routineTotal > 0 && (
            <div className="card" style={{ marginTop: 20 }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: 16, fontWeight: 700 }}>Today's Tasks</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {routineTasks.map((t) => (
                  <span
                    key={t.id}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 500,
                      background: t.is_completed ? '#dcfce7' : '#f1f5f9',
                      color: t.is_completed ? '#15803d' : '#475569',
                      textDecoration: t.is_completed ? 'line-through' : 'none',
                    }}
                  >
                    {t.is_completed ? '✓ ' : ''}{t.task_name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
