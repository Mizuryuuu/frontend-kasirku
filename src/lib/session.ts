export type Role = 'ADMIN' | 'KASIR'

export interface Session {
  token: string
  username: string
  nama: string
  role: Role
}

const KEY = 'kasirku.sesi'
let current: Session | null = baca()
const listeners = new Set<() => void>()

function baca(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null
    return s?.token && (s.role === 'ADMIN' || s.role === 'KASIR') ? s : null
  } catch {
    return null
  }
}

/** Penyimpanan sesi di luar React supaya interceptor Axios dapat memakainya juga. */
export const sessionStore = {
  get: () => current,
  set(next: Session | null) {
    current = next
    if (next) localStorage.setItem(KEY, JSON.stringify(next))
    else localStorage.removeItem(KEY)
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}

// Keluar atau masuk di tab lain ikut berlaku di tab ini.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  current = baca()
  listeners.forEach((l) => l())
})
