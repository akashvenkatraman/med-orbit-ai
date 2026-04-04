import { createContext, useContext, useState, useEffect } from 'react'

const ResultContext = createContext(null)

export function ResultProvider({ children }) {
  const [result, setResult] = useState(null)
  const [mode, setMode] = useState(() => {
    const m = localStorage.getItem('triage_mode_pref') || 'standard'
    return m === 'high_sensitivity' ? 'preventative' : m
  })

  useEffect(() => {
    localStorage.setItem('triage_mode_pref', mode)
  }, [mode])

  return (
    <ResultContext.Provider value={{ result, setResult, mode, setMode }}>
      {children}
    </ResultContext.Provider>
  )
}

export function useResult() {
  return useContext(ResultContext)
}
