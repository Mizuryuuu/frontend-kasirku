import axios, { AxiosError } from 'axios'
import { bukaAmplop } from './amplop'
import { sessionStore } from './session'
import { toast } from './toast'

export const http = axios.create({
  // Saat pengembangan, /api diteruskan oleh proxy di vite.config.ts.
  baseURL: import.meta.env.DEV
    ? ''
    : (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/+$/, ''),
  timeout: 20_000,
})

http.interceptors.request.use((config) => {
  const token = sessionStore.get()?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (res) => {
    res.data = bukaAmplop(res.data)
    return res
  },
  (err: AxiosError) => {
    const dariLogin = err.config?.url?.includes('/api/auth/login')
    if (err.response?.status === 401 && !dariLogin) {
      // Abaikan balasan telat dari sesi lama bila pengguna sudah login ulang.
      const token = sessionStore.get()?.token
      if (token && err.config?.headers.Authorization === `Bearer ${token}`) {
        sessionStore.set(null)
        toast.error('Sesi Anda berakhir. Silakan masuk kembali.')
      }
    }
    return Promise.reject(err)
  },
)

export const get = <T>(url: string, params?: object) =>
  http.get<T>(url, { params }).then((r) => r.data)
export const post = <T>(url: string, body?: unknown) => http.post<T>(url, body).then((r) => r.data)
export const put = <T>(url: string, body: unknown) => http.put<T>(url, body).then((r) => r.data)
export const patch = <T>(url: string, body?: unknown, params?: object) =>
  http.patch<T>(url, body, { params }).then((r) => r.data)
export const del = <T>(url: string) => http.delete<T>(url).then((r) => r.data)
