import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'medislotAuth'

function readStoredAuth() {
  try {
    const savedAuth = localStorage.getItem(STORAGE_KEY)
    const parsedAuth = savedAuth ? JSON.parse(savedAuth) : {}
    if (!parsedAuth || typeof parsedAuth !== 'object' || !parsedAuth.user || !parsedAuth.token) {
      return {}
    }

    return parsedAuth
  } catch (error) {
    return {}
  }
}

export function AuthProvider({ children }) {
  const [savedAuth] = useState(readStoredAuth)
  const [user, setUser] = useState(savedAuth.user || null)
  const [token, setToken] = useState(savedAuth.token || null)
  const [role, setRole] = useState(savedAuth.role || savedAuth.user?.role || null)

  function login(userData, token) {
    const userRole = userData.role || null
    setUser(userData)
    setToken(token)
    setRole(userRole)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: userData, token, role: userRole }))
  }

  function logout() {
    setUser(null)
    setToken(null)
    setRole(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
