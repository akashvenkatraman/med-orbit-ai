import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('retina_token'))
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('retina_user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (token) localStorage.setItem('retina_token', token)
    else localStorage.removeItem('retina_token')
  }, [token])

  useEffect(() => {
    if (user) localStorage.setItem('retina_user', JSON.stringify(user))
    else localStorage.removeItem('retina_user')
  }, [user])

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  const login = (accessToken, profile) => {
    setToken(accessToken)
    setUser(profile)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
