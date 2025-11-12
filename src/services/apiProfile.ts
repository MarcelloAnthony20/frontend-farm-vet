import API_URL from './api'

export interface ProfileData {
  nome?: string
  email?: string
  currentPassword?: string
  newPassword?: string
}

export interface UpdateProfileResponse {
  success: boolean
  message: string
  data?: any
}

export const profileApi = {
  updateProfile: async (profileData: ProfileData): Promise<UpdateProfileResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(profileData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw errorData
      }

      const data = await response.json()
      return data
    } catch (error: any) {
      console.error('Erro ao atualizar perfil:', error)
      throw error
    }
  }
}