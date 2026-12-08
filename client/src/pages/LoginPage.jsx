import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function handleSubmit(event) {
    event.preventDefault()
    login({ name: email.split('@')[0], email, role: 'patient' }, 'demo-session-token')
    navigate(location.state?.from?.pathname || '/book', { replace: true })
  }

  return (
    <section className="form-card auth-card">
      <p className="eyebrow">WELCOME TO MEDISLOT</p>
      <h1>Log in to your account</h1>
      <p className="muted">Use the form to preview the patient pages.</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>Email address
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required />
        </label>
        <button className="button button-primary full-width" type="submit">Log in</button>
      </form>
      <p className="form-note">Demo sign-in is local to this page; it does not contact the backend.</p>
    </section>
  )
}

export default LoginPage
