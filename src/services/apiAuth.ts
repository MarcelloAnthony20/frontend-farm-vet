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
      console.log('🔍 Iniciando login com URL:', `${this.baseUrl}/login`)
      console.log('🔍 Credenciais:', { email: credentials.email, password: '***' })
      
      const response = await fetch(`${this.baseUrl}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Para enviar cookies de sessão
        body: JSON.stringify(credentials),
      })

      console.log('🔍 Status da resposta:', response.status)
      console.log('🔍 Response OK:', response.ok)

      const data = await response.json()
      console.log('🔍 Dados da resposta:', data)
      
      return data
    } catch (error) {
      console.error('❌ Erro na requisição de login:', error)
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

  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${API_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      return {
        success: response.ok,
        message: data.status === 'healthy' ? 'Conectividade OK' : 'Backend indisponível',
      }
    } catch (error) {
      console.error('Erro ao testar conectividade:', error)
      throw error
    }
  }
}

const apiAuth = new ApiAuth()
export default apiAuth