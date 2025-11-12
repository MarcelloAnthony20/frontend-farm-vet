import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import apiAuth from '@/services/apiAuth'

interface User {
  id: number
  email: string
  nome: string
}

export const useAuthStore = defineStore('auth', () => {
  // Estado
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isLoading = ref(false)

  // Getters computados
  const isAuthenticated = computed(() => !!user.value && !!token.value)
  const userName = computed(() => user.value?.nome || '')
  const userEmail = computed(() => user.value?.email || '')

  // Carregar dados do localStorage ao inicializar
  const initAuth = () => {
    const storedToken = localStorage.getItem('farmvet_token')
    const storedUser = localStorage.getItem('farmvet_user')
    
    if (storedToken && storedUser) {
      token.value = storedToken
      try {
        user.value = JSON.parse(storedUser)
      } catch (e) {
        // Se erro ao fazer parse, limpar dados
        logout()
      }
    }
  }

  // Ação de login
  const login = async (credentials: { email: string; password: string }) => {
    isLoading.value = true
    try {
      console.log('🔍 AuthStore: Iniciando login')
      const response = await apiAuth.login(credentials)
      console.log('🔍 AuthStore: Resposta recebida:', response)
      
      if (response.success && response.user && response.token) {
        console.log('✅ AuthStore: Login bem-sucedido')
        user.value = response.user
        token.value = response.token
        
        // Salvar no localStorage
        localStorage.setItem('farmvet_token', response.token)
        localStorage.setItem('farmvet_user', JSON.stringify(response.user))
        
        return { success: true, message: response.message }
      } else {
        console.log('❌ AuthStore: Login falhou:', response.message)
        return { success: false, message: response.message }
      }
    } catch (error: any) {
      console.error('❌ AuthStore: Erro no login:', error)
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erro ao realizar login' 
      }
    } finally {
      isLoading.value = false
    }
  }

  // Ação de logout
  const logout = async () => {
    isLoading.value = true
    try {
      await apiAuth.logout()
    } catch (error) {
      console.error('Erro no logout:', error)
    } finally {
      // Limpar dados locais independente do resultado da API
      user.value = null
      token.value = null
      localStorage.removeItem('farmvet_token')
      localStorage.removeItem('farmvet_user')
      isLoading.value = false
    }
  }

  // Verificar se usuário ainda está autenticado
  const checkAuth = async () => {
    if (!token.value) return false
    
    try {
      const response = await apiAuth.me()
      if (response.success) {
        user.value = response.user
        return true
      } else {
        logout()
        return false
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error)
      logout()
      return false
    }
  }

  // Atualizar dados do usuário
  const updateUser = (userData: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...userData }
      localStorage.setItem('farmvet_user', JSON.stringify(user.value))
    }
  }

  // Inicializar ao criar a store
  initAuth()

  return {
    // Estado
    user,
    token,
    isLoading,
    
    // Getters
    isAuthenticated,
    userName,
    userEmail,
    
    // Ações
    login,
    logout,
    checkAuth,
    initAuth,
    updateUser
  }
})