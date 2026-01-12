import { useState, useEffect } from 'react'
import api from './api'
import './index.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks')
      if (Array.isArray(res.data)) {
        setTasks(res.data)
      } else {
        console.error("Unexpected API response:", res.data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title) return

    setLoading(true)
    try {
      await api.post('/tasks', { title, description })
      setTitle('')
      setDescription('')
      fetchTasks()
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending'
    try {
      // Optimistic update
      setTasks(tasks.map(t => t._id === task._id ? { ...t, status: newStatus } : t))

      await api.put(`/tasks/${task._id}`, { status: newStatus })
      fetchTasks() // Sync just in case
    } catch (err) {
      console.error(err)
      fetchTasks() // Revert
    }
  }

  const deleteTask = async (id) => {
    if (!confirm('Are you sure?')) return

    try {
      setTasks(tasks.filter(t => t._id !== id))
      await api.delete(`/tasks/${id}`)
    } catch (err) {
      console.error(err)
      fetchTasks()
    }
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Task Manager</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Organize your daily work efficiently</p>
      </header>

      <form className="add-task-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <textarea
            placeholder="Add a description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
          />
        </div>
        <button type="submit" className="add-btn" disabled={loading}>
          {loading ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div className="task-list">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Add one above!</p>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task._id} className={`task-item ${task.status === 'Completed' ? 'completed' : ''}`}>
              <div className="task-content">
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
              </div>
              <div className="task-actions">
                <button
                  className={`status-btn ${task.status === 'Pending' ? 'pending' : 'completed'}`}
                  onClick={() => toggleStatus(task)}
                >
                  {task.status === 'Pending' ? 'Mark Done' : 'Undo'}
                </button>
                <button className="delete-btn" onClick={() => deleteTask(task._id)} title="Delete">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App
