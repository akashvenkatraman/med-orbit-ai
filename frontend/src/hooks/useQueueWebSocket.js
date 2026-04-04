import { useEffect, useState, useCallback } from 'react'
import { getApiBase } from '../lib/api'

export function useQueueWebSocket() {
  const [queue, setQueue] = useState([])
  const [connected, setConnected] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const token = localStorage.getItem('retina_token')
      const headers = {}
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`${getApiBase()}/queue`, { headers })
      if (res.ok) {
        const data = await res.json()
        setQueue(data.queue || [])
      }
    } catch {
      /* offline */
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    const base = getApiBase().replace(/^http/, 'ws')
    const token = localStorage.getItem('retina_token')
    const q = token ? `?token=${encodeURIComponent(token)}` : ''
    let ws
    try {
      ws = new WebSocket(`${base}/ws/queue${q}`)
    } catch {
      return
    }
    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data)
        if (msg.type === 'queue_update' || msg.type === 'batch_complete') refresh()
        if (msg.queue) setQueue(msg.queue)
      } catch {
        refresh()
      }
    }
    return () => {
      try {
        ws.close()
      } catch {
        /* ignore */
      }
    }
  }, [refresh])

  return { queue, connected, refresh }
}
