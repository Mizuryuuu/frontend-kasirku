import { useSyncExternalStore } from 'react'
import { useAksi } from '@/lib/query'
import { sessionStore, type Role, type Session } from '@/lib/session'
import * as api from './api'

export const beranda = (role: Role) => (role === 'ADMIN' ? '/dashboard' : '/shift')

export function useSesiOpsional(): Session | null {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get)
}

/** Hanya dipakai di dalam rute yang sudah dijaga RequireAuth. */
export function useSesi(): Session {
  const s = useSesiOpsional()
  if (!s) throw new Error('useSesi dipakai di luar rute terproteksi')
  return s
}

export const useLogin = () =>
  useAksi(api.login, { senyap: true }, {
    onSuccess: ({ token, username, nama, role }) =>
      sessionStore.set({ token, username, nama, role }),
  })
