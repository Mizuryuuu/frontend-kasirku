export type ToastKind = 'success' | 'error' | 'warning'
export interface ToastItem {
  id: number
  kind: ToastKind
  text: string
}

let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function push(kind: ToastKind, text: string) {
  // Pesan yang sama tidak ditumpuk.
  items = [...items.filter((t) => t.text !== text), { id: nextId++, kind, text }].slice(-4)
  const id = items[items.length - 1].id
  emit()
  setTimeout(() => dismiss(id), kind === 'success' ? 3500 : 6500)
}

export function dismiss(id: number) {
  items = items.filter((t) => t.id !== id)
  emit()
}

export const toast = {
  success: (t: string) => push('success', t),
  error: (t: string) => push('error', t),
  warning: (t: string) => push('warning', t),
}

export const toastStore = {
  get: () => items,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}
