import React, { useState, useEffect, useCallback } from 'react';
import { morningRoutineAPI } from '../services/api';

const DEFAULT_TASKS = [
  'Exercise / Workout',
  'Shower',
  'Breakfast',
  'Meditation',
  'Journaling',
  'Planning the day',
];

const today = () => new Date().toISOString().split('T')[0];

export default function MorningRoutine() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTaskName, setNewTaskName] = useState('');
  const [selectedDate, setSelectedDate] = useState(today());
  const [addingDefault, setAddingDefault] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await morningRoutineAPI.getAll(selectedDate);
      setTasks(res.data);
    } catch (e) {
      setError('Could not load tasks. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const addTask = async (name) => {
    if (!name.trim()) return;
    try {
      const res = await morningRoutineAPI.create({ task_name: name.trim(), date: selectedDate });
      setTasks((prev) => [...prev, res.data]);
      setNewTaskName('');
    } catch (e) {
      setError('Failed to add task');
    }
  };

  const toggleTask = async (task) => {
    try {
      const isCompleting = !task.is_completed;
      const res = await morningRoutineAPI.update(task.id, {
        is_completed: isCompleting,
        completed_at: isCompleting ? new Date().toISOString() : null,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data : t)));
    } catch (e) {
      setError('Failed to update task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await morningRoutineAPI.delete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      setError('Failed to delete task');
    }
  };

  const addDefaultTasks = async () => {
    setAddingDefault(true);
    for (const name of DEFAULT_TASKS) {
      if (!tasks.find((t) => t.task_name === name)) {
        try {
          const res = await morningRoutineAPI.create({ task_name: name, date: selectedDate });
          setTasks((prev) => [...prev, res.data]);
        } catch {}
      }
    }
    setAddingDefault(false);
  };

  const completed = tasks.filter((t) => t.is_completed).length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="fade-in" style={{ maxWidth: 600, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h2 className="section-title">🌅 Morning Routine</h2>
        <p className="section-subtitle">Start your day right — track your morning habits.</p>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="date"
            className="input"
            style={{ width: 'auto' }}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button
            className="btn btn-secondary"
            onClick={addDefaultTasks}
            disabled={addingDefault}
          >
            {addingDefault ? <span className="spinner" /> : '✨'} Add Default Tasks
          </button>
        </div>
      </div>

      {/* Progress */}
      {total > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Daily Progress</span>
            <span style={{ fontWeight: 700, color: '#6366f1' }}>{progress}%</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <p style={{ marginTop: 8, fontSize: 13, color: '#64748b' }}>
            {completed} of {total} tasks completed
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#b91c1c', fontSize: 14 }}>
          {error}
        </div>
      )}

      {/* Add task */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            className="input"
            placeholder="Add a new task…"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask(newTaskName)}
          />
          <button className="btn btn-primary" onClick={() => addTask(newTaskName)}>
            + Add
          </button>
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p>No tasks yet. Add tasks above or click "Add Default Tasks".</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tasks.map((task) => (
            <div
              key={task.id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 16px',
                opacity: task.is_completed ? 0.75 : 1,
              }}
            >
              <button
                onClick={() => toggleTask(task)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  border: task.is_completed ? 'none' : '2px solid #cbd5e1',
                  background: task.is_completed ? '#6366f1' : 'transparent',
                  cursor: 'pointer',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: 13,
                  transition: 'all 0.15s',
                }}
              >
                {task.is_completed && '✓'}
              </button>

              <div style={{ flex: 1 }}>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 500,
                    textDecoration: task.is_completed ? 'line-through' : 'none',
                    color: task.is_completed ? '#94a3b8' : '#1e293b',
                  }}
                >
                  {task.task_name}
                </span>
                {task.completed_at && (
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                    Completed at {new Date(task.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                )}
              </div>

              {task.is_completed ? (
                <span className="badge badge-green">Done</span>
              ) : (
                <span className="badge badge-yellow">Pending</span>
              )}

              <button
                className="btn btn-danger"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => deleteTask(task.id)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
