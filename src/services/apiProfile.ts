import API_URL from './api'

export interface ProfileData {
  nome?: string
  email?: string
  currentPassword?: string
  newPassword?: string
}

export interface CreateUserData {
  nome: string
  email: string
  password: string
  currentPassword: string
}

export interface DeleteAccountData {
  currentPassword: string
}

export interface UpdateProfileResponse {
  success: boolean
  message: string
  data?: any
}

export interface CreateUserResponse {
  success: boolean
  message: string
  user?: any
}

export interface DeleteAccountResponse {
  success: boolean
  message: string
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
  },

  createUser: async (userData: CreateUserData): Promise<CreateUserResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(userData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw errorData
      }

      const data = await response.json()
      return data
    } catch (error: any) {
      console.error('Erro ao criar usuário:', error)
      throw error
    }
  },

  deleteAccount: async (deleteData: DeleteAccountData): Promise<DeleteAccountResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/delete-account`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(deleteData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw errorData
      }

      const data = await response.json()
      return data
    } catch (error: any) {
      console.error('Erro ao excluir conta:', error)
      throw error
    }
  }
}