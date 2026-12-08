import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiRequest from '../services/api.js'

function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      const result = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, phone, password },
      })

      navigate('/', {
        replace: true,
        state: { registrationMessage: result.message || 'Registration successful. Please log in.' },
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="form-card auth-card">
      <p className="eyebrow">JOIN MEDISLOT</p>
      <h1>Create your account</h1>
      <p className="muted">Register as a patient to book clinic appointments.</p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label htmlFor="registerName">Full name
          <input
            id="registerName"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            required
          />
        </label>
        <label htmlFor="registerEmail">Email address
          <input
            id="registerEmail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>
        <label htmlFor="registerPhone">Phone number
          <input
            id="registerPhone"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength="10"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="10-digit phone number"
            required
          />
        </label>
        <label htmlFor="registerPassword">Password
          <input
            id="registerPassword"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a password"
            required
          />
        </label>
        <label htmlFor="confirmPassword">Confirm password
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Enter your password again"
            required
          />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary full-width" type="submit" disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p className="auth-link-row">
        Already have an account? <Link to="/">Login</Link>
      </p>
    </section>
  )
}

export default RegisterPage
