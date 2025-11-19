import API_URL from './api'

interface User {
  id: number
  email: string
  nome: string
  ativo: boolean
  created?: string
}

interface CreateUserData {
  email: string
  password: string
  nome: string
}

interface UpdateUserData {
  email?: string
  nome?: string
  ativo?: boolean
}

interface UserResponse {
  success: boolean
  message?: string
  data?: User
  errors?: any
}

interface UsersListResponse {
  success: boolean
  data?: User[]
  message?: string
}

class ApiUser {
  private baseUrl: string

  constructor() {
    this.baseUrl = `${API_URL}/users`
  }

  async getUsers(): Promise<UsersListResponse> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
      throw error
    }
  }

  async createUser(userData: CreateUserData): Promise<UserResponse> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(userData),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Erro ao criar usuário:', error)
      throw error
    }
  }

  async updateUser(id: number, userData: UpdateUserData): Promise<UserResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(userData),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error)
      throw error
    }
  }
}

const apiUser = new ApiUser()
export default apiUser