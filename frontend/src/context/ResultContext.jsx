import { createContext, useContext, useState } from 'react'

const ResultContext = createContext(null)

export function ResultProvider({ children }) {
  const [result, setResult] = useState(null)
  const [mode, setMode] = useState('standard')

  return (
    <ResultContext.Provider value={{ result, setResult, mode, setMode }}>
      {children}
    </ResultContext.Provider>
  )
}

export function useResult() {
  return useContext(ResultContext)
}
