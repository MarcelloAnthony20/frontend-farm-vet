import API_URL from './api'

interface LoginCredentials {
  email: string
  password: string
}

interface LoginResponse {
  success: boolean
  message: string
  user?: {
    id: number
    email: string
    nome: string
  }
  token?: string
}

interface MeResponse {
  success: boolean
  user?: {
    id: number
    email: string
    nome: string
  }
  message?: string
}

interface LogoutResponse {
  success: boolean
  message: string
}

class ApiAuth {
  private baseUrl: string

  constructor() {
    this.baseUrl = `${API_URL}/auth`
  }

  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Para enviar cookies de sessão
        body: JSON.stringify(credentials),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Erro na requisição de login:', error)
      throw error
    }
  }

  async logout(): Promise<LogoutResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Erro na requisição de logout:', error)
      throw error
    }
  }

  async me(): Promise<MeResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Erro na requisição me:', error)
      throw error
    }
  }
}

const apiAuth = new ApiAuth()
export default apiAuth