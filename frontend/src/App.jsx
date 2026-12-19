import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:5000/api/applications'

const STATUSES = ['All', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']
const APP_STATUSES = STATUSES.slice(1)

function App() {
  const [jobs, setJobs] = useState([])
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // "Add Application" form state
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [appStatus, setAppStatus] = useState('Applied')
  const [deadline, setDeadline] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const loadJobs = () => {
    const url =
      status === 'All'
        ? API_URL
        : `${API_URL}?status=${encodeURIComponent(status)}`

    setLoading(true)
    setError(null)
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load applications (${response.status})`)
        }
        return response.json()
      })
      .then((data) => {
        setJobs(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message || 'Something went wrong loading applications.')
        setLoading(false)
      })
  }

  useEffect(() => {
    loadJobs()
  }, [status])

  const handleAdd = (e) => {
    e.preventDefault()
    if (!company || !role) {
      setError('Company and role are required.')
      return
    }
    setSubmitting(true)
    setError(null)
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ company, role, status: appStatus, deadline, notes })
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to add application (${response.status})`)
        }
        return response.json()
      })
      .then(() => {
        setCompany('')
        setRole('')
        setAppStatus('Applied')
        setDeadline('')
        setNotes('')
        setSubmitting(false)
        return loadJobs()
      })
      .catch((err) => {
        setSubmitting(false)
        setError(err.message || 'Failed to add application.')
      })
  }

  const handleStatusChange = (job, newStatus) => {
    setError(null)
    fetch(`${API_URL}/${job._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to update status (${response.status})`)
        }
        return response.json()
      })
      .then(() => loadJobs())
      .catch((err) => {
        setError(err.message || 'Failed to update status.')
      })
  }

  const handleDelete = (job) => {
    setDeletingId(job._id)
    setError(null)
    fetch(`${API_URL}/${job._id}`, { method: 'DELETE' })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to delete application (${response.status})`)
        }
        setDeletingId(null)
        return loadJobs()
      })
      .catch((err) => {
        setDeletingId(null)
        setError(err.message || 'Failed to delete application.')
      })
  }

  if (loading) {
    return (
      <main className="page">
        <h1>Job Application Tracker</h1>
        <p>Loading applications…</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="page">
        <h1>Job Application Tracker</h1>
        <p className="error">{error}</p>
      </main>
    )
  }

  const filteredJobs = jobs

  return (
    <main className="page">
      <h1>Job Application Tracker</h1>

      <section className="add-form">
        <h2>Add Application</h2>
        <form onSubmit={handleAdd}>
          <div className="field">
            <label htmlFor="company">Company</label>
            <input
              id="company"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="role">Role</label>
            <input
              id="role"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="appStatus">Status</label>
            <select id="appStatus" value={appStatus} onChange={(e) => setAppStatus(e.target.value)}>
              {APP_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="deadline">Deadline</label>
            <input id="deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Adding…' : 'Add Application'}
          </button>
          <p className="hint">Fields marked required are mandatory. On success the form resets and the list reloads.</p>
        </form>
      </section>

      <div className="filter">
        <label htmlFor="status">Filter by status:</label>
        <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filteredJobs.length === 0 ? (
        <p className="empty">No applications found.</p>
      ) : (
        <div className="cards">
          {filteredJobs.map((job) => (
            <article className="card" key={job._id}>
              <h2>{job.company}</h2>
              <p className="role">{job.role}</p>
              <p className="status"><strong>Status:</strong> {job.status}</p>
              <p className="deadline"><strong>Deadline:</strong> {job.deadline || '—'}</p>
              <p className="notes"><strong>Notes:</strong> {job.notes || '—'}</p>
              <div className="card-actions">
                <select value={job.status} onChange={(e) => handleStatusChange(job, e.target.value)}>
                  {APP_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  className="delete"
                  onClick={() => handleDelete(job)}
                  disabled={deletingId === job._id}
                >
                  {deletingId === job._id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default App
