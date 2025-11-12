<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card class="elevation-4">
          <v-card-title class="text-h5 pa-4">
            <v-icon color="primary" class="mr-3">mdi-account-edit</v-icon>
            Editar Perfil
          </v-card-title>
          
          <v-divider />
          
          <v-card-text class="pa-6">
            <!-- Informações do usuário atual -->
            <div class="text-center mb-6">
              <v-avatar size="80" color="primary">
                <v-icon color="white" size="40">mdi-account</v-icon>
              </v-avatar>
              <h3 class="mt-3">{{ authStore.userName }}</h3>
              <p class="text-grey-darken-1">{{ authStore.userEmail }}</p>
            </div>

            <!-- Formulário de edição -->
            <v-form ref="profileForm" v-model="formValid" @submit.prevent="handleSubmit">
              <v-text-field
                v-model="formData.nome"
                label="Nome completo"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-account"
                :rules="nameRules"
                required
                class="mb-3"
              />

              <v-text-field
                v-model="formData.email"
                label="Email"
                type="email"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-email"
                :rules="emailRules"
                required
                class="mb-3"
              />

              <v-text-field
                v-model="formData.currentPassword"
                label="Senha atual (obrigatória para alterar dados)"
                :type="showCurrentPassword ? 'text' : 'password'"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-lock"
                :append-inner-icon="showCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
                :rules="currentPasswordRules"
                required
                class="mb-3"
                @click:append-inner="showCurrentPassword = !showCurrentPassword"
              />

              <v-divider class="my-4" />
              
              <h4 class="mb-3">Alterar senha (opcional)</h4>

              <v-text-field
                v-model="formData.newPassword"
                label="Nova senha (deixe vazio para não alterar)"
                :type="showNewPassword ? 'text' : 'password'"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-lock-plus"
                :append-inner-icon="showNewPassword ? 'mdi-eye' : 'mdi-eye-off'"
                :rules="newPasswordRules"
                class="mb-3"
                @click:append-inner="showNewPassword = !showNewPassword"
              />

              <v-text-field
                v-model="formData.confirmPassword"
                label="Confirmar nova senha"
                :type="showConfirmPassword ? 'text' : 'password'"
                variant="outlined"
                density="comfortable"
                prepend-inner-icon="mdi-lock-check"
                :append-inner-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
                :rules="confirmPasswordRules"
                class="mb-3"
                @click:append-inner="showConfirmPassword = !showConfirmPassword"
              />

              <!-- Mensagem de erro geral -->
              <v-alert
                v-if="errorMessage"
                type="error"
                variant="tonal"
                density="compact"
                class="mb-4"
              >
                {{ errorMessage }}
              </v-alert>

              <!-- Mensagem de sucesso -->
              <v-alert
                v-if="successMessage"
                type="success"
                variant="tonal"
                density="compact"
                class="mb-4"
              >
                {{ successMessage }}
              </v-alert>

              <!-- Botões de ação -->
              <div class="d-flex gap-3 mt-6">
                <v-btn
                  color="grey"
                  variant="outlined"
                  prepend-icon="mdi-arrow-left"
                  @click="goBack"
                >
                  Voltar
                </v-btn>
                
                <v-spacer />
                
                <v-btn
                  type="submit"
                  color="primary"
                  :loading="isLoading"
                  :disabled="!formValid"
                  prepend-icon="mdi-content-save"
                >
                  Salvar Alterações
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { profileApi, type ProfileData } from '@/services/apiProfile'

const router = useRouter()
const authStore = useAuthStore()

// Refs
const profileForm = ref()
const formValid = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Controle de visibilidade das senhas
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// Dados do formulário
const formData = reactive({
  nome: '',
  email: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Regras de validação
const nameRules = [
  (v: string) => !!v || 'Nome é obrigatório',
  (v: string) => v.length >= 2 || 'Nome deve ter pelo menos 2 caracteres'
]

const emailRules = [
  (v: string) => !!v || 'Email é obrigatório',
  (v: string) => /.+@.+\..+/.test(v) || 'Email deve ser válido'
]

const currentPasswordRules = [
  (v: string) => !!v || 'Senha atual é obrigatória para confirmar as alterações'
]

const newPasswordRules = [
  (v: string) => !v || v.length >= 6 || 'Nova senha deve ter pelo menos 6 caracteres'
]

const confirmPasswordRules = [
  (v: string) => {
    if (formData.newPassword && !v) {
      return 'Confirme a nova senha'
    }
    if (formData.newPassword && v !== formData.newPassword) {
      return 'Senhas não coincidem'
    }
    return true
  }
]

// Carregar dados do usuário
onMounted(() => {
  formData.nome = authStore.userName
  formData.email = authStore.userEmail
})

// Função para voltar
function goBack() {
  router.go(-1)
}

// Função para limpar mensagens
function clearMessages() {
  errorMessage.value = ''
  successMessage.value = ''
}

// Função para submeter o formulário
async function handleSubmit() {
  if (!formValid.value) return

  isLoading.value = true
  clearMessages()

  try {
    const profileData: ProfileData = {
      nome: formData.nome,
      email: formData.email,
      currentPassword: formData.currentPassword
    }

    // Se nova senha foi fornecida, incluir no update
    if (formData.newPassword) {
      profileData.newPassword = formData.newPassword
    }

    const response = await profileApi.updateProfile(profileData)

    if (response.success) {
      successMessage.value = response.message
      
      // Atualizar dados do usuário na store
      authStore.updateUser({
        nome: formData.nome,
        email: formData.email
      })
      
      // Limpar senhas após sucesso
      formData.currentPassword = ''
      formData.newPassword = ''
      formData.confirmPassword = ''
    }

  } catch (error: any) {
    console.error('Erro ao salvar perfil:', error)
    if (error.message) {
      errorMessage.value = error.message
    } else if (error.success === false) {
      errorMessage.value = error.message || 'Erro ao salvar perfil'
    } else {
      errorMessage.value = 'Erro ao salvar perfil. Tente novamente.'
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.v-card {
  border-radius: 12px;
}

.v-btn {
  text-transform: none;
  font-weight: 500;
}

.gap-3 {
  gap: 12px;
}
</style>