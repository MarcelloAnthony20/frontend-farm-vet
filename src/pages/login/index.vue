<template>
  <v-app>
    <v-main>
      <v-container fluid class="login-container">
        <v-row justify="center" align="center" class="fill-height">
          <v-col cols="12" sm="8" md="6" lg="4" xl="3">
            <v-card class="login-card pa-6">
              <!-- Logo/Cabeçalho -->
              <div class="text-center mb-6">
                <v-avatar class="mb-4 logo-avatar">
                  <v-img src="@/assets/images/farmvetlogo.png" alt="FarmVet Logo" />
                </v-avatar>
                <h1 class="text-h4 font-weight-bold primary--text">Farm<span class="vet-text">VET</span></h1>
                <p class="text-body-1 text-grey-darken-1">Sistema de gestão de produtos farmacêuticos e hospitalares da Farmácia do Hospital Veterinário da FAMEZ</p>
              </div>

              <!-- Formulário de Login -->
              <v-form ref="loginForm" v-model="formValid" @submit.prevent="handleLogin">
                <v-text-field
                  v-model="credentials.email"
                  label="Email"
                  type="email"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-email"
                  :rules="emailRules"
                  :error-messages="fieldErrors.email"
                  required
                  class="mb-3"
                />

                <v-text-field
                  v-model="credentials.password"
                  :label="'Senha'"
                  :type="showPassword ? 'text' : 'password'"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="mdi-lock"
                  :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                  :rules="passwordRules"
                  :error-messages="fieldErrors.password"
                  required
                  class="mb-4"
                  @click:append-inner="showPassword = !showPassword"
                />

                <!-- Mensagem de Erro Geral -->
                <v-alert
                  v-if="errorMessage"
                  type="error"
                  variant="tonal"
                  density="compact"
                  class="mb-4"
                >
                  {{ errorMessage }}
                </v-alert>

                <!-- Botão de Login -->
                <v-btn
                  type="submit"
                  size="large"
                  block
                  :loading="authStore.isLoading"
                  :disabled="!formValid"
                  class="mb-4 login-btn"
                >
                  <template #prepend>
                    <v-icon>mdi-login</v-icon>
                  </template>
                  Entrar
                </v-btn>
              </v-form>

              <!-- Informações de Acesso -->
              <v-divider class="my-4" />
              
              <div class="text-center">
                <p class="text-body-2 text-grey-darken-1 mb-2">Contas de Acesso Padrão:</p>
                <div class="demo-accounts">
                  <v-chip size="small" class="ma-1" @click="fillCredentials('admin@farmvet.com', 'admin123')">
                    admin@farmvet.com
                  </v-chip>
                  <v-chip size="small" class="ma-1" @click="fillCredentials('gestor1@farmvet.com', 'gestor123')">
                    gestor1@farmvet.com
                  </v-chip>
                  <v-chip size="small" class="ma-1" @click="fillCredentials('gestor2@farmvet.com', 'gestor456')">
                    gestor2@farmvet.com
                  </v-chip>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loginForm = ref()
const formValid = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')

const credentials = reactive({
  email: '',
  password: ''
})

const fieldErrors = reactive({
  email: '',
  password: ''
})

// Regras de validação
const emailRules = [
  (v: string) => !!v || 'Email é obrigatório',
  (v: string) => /.+@.+\..+/.test(v) || 'Email deve ser válido'
]

const passwordRules = [
  (v: string) => !!v || 'Senha é obrigatória',
  (v: string) => v.length >= 6 || 'Senha deve ter pelo menos 6 caracteres'
]

// Preencher credenciais de demonstração
const fillCredentials = (email: string, password: string) => {
  credentials.email = email
  credentials.password = password
}

// Submissão do formulário
const handleLogin = async () => {
  if (!formValid.value) return

  // Limpar mensagens de erro
  errorMessage.value = ''
  fieldErrors.email = ''
  fieldErrors.password = ''

  try {
    const result = await authStore.login({
      email: credentials.email,
      password: credentials.password
    })

    if (result.success) {
      // Redirecionar para dashboard
      router.push('/')
    } else {
      errorMessage.value = result.message
    }
  } catch (error: any) {
    console.error('Erro no login:', error)
    errorMessage.value = 'Erro ao realizar login. Tente novamente.'
  }
}

// Verificar se já está logado ao carregar a página
if (authStore.isAuthenticated) {
  router.push('/')
}

// Testar conectividade com o backend ao carregar
import apiAuth from '@/services/apiAuth'
apiAuth.testConnection().then(() => {
  console.log('✅ Conectividade com backend OK')
}).catch((error) => {
  console.error('❌ Problema de conectividade:', error)
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: #0B4D66;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fill-height {
  height: auto;
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
}

.primary--text {
  color: #1887B4 !important;
}

.demo-accounts {
  max-width: 280px;
  margin: 0 auto;
}

.demo-accounts .v-chip {
  cursor: pointer;
  transition: all 0.2s ease;
}

.demo-accounts .v-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

/* Customização do formulário */
:deep(.v-text-field .v-field) {
  background: #fafafa;
  border-radius: 8px;
}

:deep(.v-text-field .v-field:focus-within) {
  border-color: #1887B4;
}

:deep(.v-btn) {
  border-radius: 8px !important;
  font-weight: 600;
  text-transform: none;
}

.login-btn {
  background-color: #4CAF50 !important;
  color: white !important;
}

.login-btn:hover {
  background-color: #45a049 !important;
}

.logo-avatar {
  width: 200px !important;
  height: 200px !important;
}

.vet-text {
  color: #4CAF50 !important;
}
</style>