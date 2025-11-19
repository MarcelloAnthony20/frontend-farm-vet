import apiAuth from '@/services/apiAuth'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

interface User {
  id: number
  email: string
  nome: string
}

export const useAuthStore = defineStore('auth', () => {
  // Estado
  const user = ref<User | null>(null)
  const isLoading = ref(false)

  const isAuthenticated = computed(() => !!user.value)
  const userName = computed(() => user.value?.nome || '')
  const userEmail = computed(() => user.value?.email || '')


  const initAuth = () => {
    const storedUser = localStorage.getItem('farmvet_user')

    if (storedUser) {
      try {
        user.value = JSON.parse(storedUser)
      } catch (e) {
        // Se erro ao fazer parse, limpar dados
        logout()
      }
    }
  }


  const login = async (credentials: { email: string; password: string }) => {
    isLoading.value = true
    try {
      console.log('🔍 AuthStore: Iniciando login')
      const response = await apiAuth.login(credentials)
      console.log('🔍 AuthStore: Resposta recebida:', response)

      if (response.success && response.user) {
        console.log('✅ AuthStore: Login bem-sucedido')
        user.value = response.user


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

      user.value = null
      localStorage.removeItem('farmvet_user')
      isLoading.value = false
    }
  }


  const checkAuth = async () => {
    if (!user.value) return false

    try {
      const response = await apiAuth.me()
      if (response.success && response.user) {
        user.value = response.user
        localStorage.setItem('farmvet_user', JSON.stringify(response.user))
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

  initAuth()

  return {
    user,
    isLoading,
    isAuthenticated,
    userName,
    userEmail,
    login,
    logout,
    checkAuth,
    initAuth,
    updateUser
  }
})
