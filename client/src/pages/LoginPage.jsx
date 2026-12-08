import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import apiRequest from '../services/api.js'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      })

      login(result.user, result.token)
      navigate('/my-appointments', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="form-card auth-card">
      <p className="eyebrow">WELCOME TO MEDISLOT</p>
      <h1>Log in to your account</h1>
      <p className="muted">Enter your account details to continue.</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>Email address
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary full-width" type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </section>
  )
}

export default LoginPage
