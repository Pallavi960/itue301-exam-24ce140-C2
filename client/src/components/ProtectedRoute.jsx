import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function ProtectedRoute({ children, allowedRole }) {
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/my-appointments" replace />
  }

  return children
}

export default ProtectedRoute
