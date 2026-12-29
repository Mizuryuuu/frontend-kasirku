import { useQuery } from '@tanstack/react-query'
import { useAksi } from '@/lib/query'
import { sessionStore } from '@/lib/session'
import * as api from './api'

export const useProfile = () => useQuery({ queryKey: ['profile'], queryFn: api.getProfile })

export const useUpdateProfile = () =>
  useAksi(
    api.updateProfile,
    { sukses: 'Profil disimpan', segarkan: [['profile'], ['users']] },
    {
      onSuccess: ({ nama }) => {
        const sesi = sessionStore.get()
        if (sesi) sessionStore.set({ ...sesi, nama })
      },
    },
  )
