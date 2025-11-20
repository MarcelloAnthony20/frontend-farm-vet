<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="10" lg="8">
        <!-- Cartão principal com abas -->
        <v-card class="elevation-4">
          <!-- Cabeçalho azul -->
          <div class="header-blue pa-4">
            <v-icon color="white" class="mr-3">mdi-account-multiple</v-icon>
            <div>
              <h2 class="text-h5 white--text mb-1">Gerenciar Usuários</h2>
              <p class="text-body-2 white--text">Gerenciar usuários do sistema.</p>
            </div>
          </div>
          
          <!-- Abas -->
          <v-tabs v-model="activeTab" color="primary" grow class="tabs-container">
            <v-tab value="profile">Editar Perfil</v-tab>
            <v-tab value="create-user">Criar Usuário</v-tab>
            <v-tab value="delete-account">Excluir Conta</v-tab>
          </v-tabs>
          
          <v-card-text class="pa-8 content-area">
            <v-tabs-window v-model="activeTab">
              
              <!-- ABA 1: Editar Perfil -->
              <v-tabs-window-item value="profile">
                <!-- Informações do usuário atual -->
                <div class="text-center mb-6">
                  <v-avatar size="80" color="primary">
                    <v-icon color="white" size="40">mdi-account</v-icon>
                  </v-avatar>
                  <h3 class="mt-3">{{ authStore.userName }}</h3>
                  <p class="text-grey-darken-1">{{ authStore.userEmail }}</p>
                </div>

                <!-- Formulário de edição -->
                <v-form ref="profileForm" v-model="profileFormValid" @submit.prevent="handleUpdateProfile">
                  <v-text-field
                    v-model="profileFormData.nome"
                    placeholder="Nome completo"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-account"
                    :rules="nameRules"
                    required
                    class="mb-3"
                  />

                  <v-text-field
                    v-model="profileFormData.email"
                    placeholder="Email"
                    type="email"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-email"
                    :rules="emailRules"
                    required
                    class="mb-3"
                  />

                  <v-text-field
                    v-model="profileFormData.currentPassword"
                    placeholder="Senha atual (obrigatória para alterar dados)"
                    :type="showProfileCurrentPassword ? 'text' : 'password'"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-lock"
                    :append-inner-icon="showProfileCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    :rules="currentPasswordRules"
                    required
                    class="mb-4"
                    @click:append-inner="showProfileCurrentPassword = !showProfileCurrentPassword"
                  />

                  <h4 class="mb-3 text-grey-darken-2">Alterar senha (opcional)</h4>

                  <v-text-field
                    v-model="profileFormData.newPassword"
                    placeholder="Nova senha (deixe vazio para não alterar)"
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
                    v-model="profileFormData.confirmPassword"
                    placeholder="Confirmar nova senha"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-lock-check"
                    :append-inner-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    :rules="confirmPasswordRules"
                    class="mb-3"
                    @click:append-inner="showConfirmPassword = !showConfirmPassword"
                  />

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
                      :loading="isLoadingProfile"
                      :disabled="!profileFormValid"
                      prepend-icon="mdi-content-save"
                    >
                      Salvar Alterações
                    </v-btn>
                  </div>
                </v-form>
              </v-tabs-window-item>

              <!-- ABA 2: Criar Usuário -->
              <v-tabs-window-item value="create-user">
                <div class="text-center mb-6">
                  <v-icon color="success" size="60">mdi-account-plus</v-icon>
                  <h3 class="mt-3">Criar Novo Usuário</h3>
                  <p class="text-grey-darken-1">Adicione um novo usuário ao sistema</p>
                </div>

                <v-form ref="createUserForm" v-model="createUserFormValid" @submit.prevent="handleCreateUser">
                  <v-text-field
                    v-model="createUserFormData.nome"
                    placeholder="Nome completo do novo usuário"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-account"
                    :rules="nameRules"
                    required
                    class="mb-3"
                  />

                  <v-text-field
                    v-model="createUserFormData.email"
                    placeholder="Email do novo usuário"
                    type="email"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-email"
                    :rules="emailRules"
                    required
                    class="mb-3"
                  />

                  <v-text-field
                    v-model="createUserFormData.password"
                    placeholder="Senha do novo usuário"
                    :type="showNewUserPassword ? 'text' : 'password'"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-lock"
                    :append-inner-icon="showNewUserPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    :rules="passwordRules"
                    required
                    class="mb-4"
                    @click:append-inner="showNewUserPassword = !showNewUserPassword"
                  />

                  <h4 class="mb-3 text-error font-weight-bold">Confirmação de Segurança</h4>
                  <p class="text-caption mb-3">Digite sua senha atual para confirmar esta ação</p>

                  <v-text-field
                    v-model="createUserFormData.currentPassword"
                    placeholder="Sua senha atual"
                    :type="showCreateUserCurrentPassword ? 'text' : 'password'"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-shield-lock"
                    :append-inner-icon="showCreateUserCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    :rules="currentPasswordRules"
                    required
                    class="mb-4"
                    @click:append-inner="showCreateUserCurrentPassword = !showCreateUserCurrentPassword"
                  />

                  <!-- Botões de ação -->
                  <div class="d-flex gap-3 mt-6">
                    <v-btn
                      color="grey"
                      variant="outlined"
                      prepend-icon="mdi-cancel"
                      @click="resetCreateUserForm"
                    >
                      Cancelar
                    </v-btn>
                    
                    <v-spacer />
                    
                    <v-btn
                      type="submit"
                      color="success"
                      :loading="isLoadingCreateUser"
                      :disabled="!createUserFormValid"
                      prepend-icon="mdi-account-plus"
                    >
                      Criar Usuário
                    </v-btn>
                  </div>
                </v-form>
              </v-tabs-window-item>

              <!-- ABA 3: Excluir Conta -->
              <v-tabs-window-item value="delete-account">
                <div class="text-center mb-6">
                  <div class="delete-icon-container">
                    <v-icon color="error" size="60">mdi-account-remove</v-icon>
                  </div>
                  <h3 class="mt-3 text-error">Excluir Usuário Existente</h3>
                  <p class="text-grey-darken-1">Esta ação é irreversível</p>
                </div>

                <v-form ref="deleteAccountForm" v-model="deleteAccountFormValid" @submit.prevent="confirmDeleteAccount">
                  <h4 class="mb-3 text-error">Confirmação de Segurança</h4>
                  <p class="text-caption mb-3">Digite sua senha atual para confirmar a exclusão da conta</p>

                  <v-text-field
                    v-model="deleteAccountFormData.currentPassword"
                    label="Sua senha atual"
                    :type="showDeleteCurrentPassword ? 'text' : 'password'"
                    variant="outlined"
                    density="comfortable"
                    prepend-inner-icon="mdi-shield-lock"
                    :append-inner-icon="showDeleteCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    :rules="currentPasswordRules"
                    required
                    class="mb-3"
                    @click:append-inner="showDeleteCurrentPassword = !showDeleteCurrentPassword"
                  />

                  <!-- Botões de ação -->
                  <div class="d-flex gap-3 mt-6">
                    <v-btn
                      color="grey"
                      variant="outlined"
                      prepend-icon="mdi-arrow-left"
                      @click="activeTab = 'profile'"
                    >
                      Voltar ao Perfil
                    </v-btn>
                    
                    <v-spacer />
                    
                    <v-btn
                      type="submit"
                      color="error"
                      :loading="isLoadingDeleteAccount"
                      :disabled="!deleteAccountFormValid"
                      prepend-icon="mdi-delete-forever"
                    >
                      Excluir Conta Permanentemente
                    </v-btn>
                  </div>
                </v-form>
              </v-tabs-window-item>
              
            </v-tabs-window>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Dialog de confirmação de exclusão -->
    <v-dialog v-model="showDeleteConfirmDialog" max-width="450" persistent>
      <v-card class="dialog-card">
        <!-- Cabeçalho com fundo azul -->
        <div class="dialog-header-blue pa-4 d-flex align-center justify-space-between">
          <h3 class="text-h6 white--text mb-0">Excluir Usuário</h3>
          <v-icon color="white" @click="showDeleteConfirmDialog = false" style="cursor: pointer;">mdi-close</v-icon>
        </div>
        
        <v-card-text class="pa-8">
          <div class="text-center mb-6">
            <v-icon color="warning" size="60">mdi-alert-circle</v-icon>
          </div>
          
          <p class="text-h6 mb-3 text-center font-weight-bold">Tem certeza que deseja excluir o usuário atual?</p>
          <p class="text-body-2 text-center text-grey-darken-1">Esta ação irá remover o usuário permanentemente.</p>
        </v-card-text>
        
        <v-card-actions class="pa-4 d-flex gap-3">
          <v-btn 
            variant="outlined"
            color="grey"
            prepend-icon="mdi-close"
            @click="showDeleteConfirmDialog = false"
          >
            CANCELAR
          </v-btn>
          
          <v-spacer />
          
          <v-btn
            @click="handleDeleteAccount"
            :loading="isLoadingDeleteAccount"
            prepend-icon="mdi-delete"
            class="btn-excluir"
          >
            EXCLUIR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>

  <!-- Alertas flutuantes (padrão do inventario) -->
  <v-alert
    v-if="showSuccessAlert"
    type="success"
    dismissible
    class="mb-3 floating-alert"
    dense
  >
    {{ alertMessage }}
  </v-alert>

  <v-alert
    v-if="showErrorAlert"
    type="error"
    dismissible
    class="mb-3 floating-alert"
    dense
  >
    {{ alertMessage }}
  </v-alert>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { profileApi, type ProfileData, type CreateUserData, type DeleteAccountData } from '@/services/apiProfile'

const router = useRouter()
const authStore = useAuthStore()

// Controle de abas
const activeTab = ref('profile')

// Refs dos formulários
const profileForm = ref()
const createUserForm = ref()
const deleteAccountForm = ref()

// Estados dos formulários
const profileFormValid = ref(false)
const createUserFormValid = ref(false)
const deleteAccountFormValid = ref(false)

// Estados de loading
const isLoadingProfile = ref(false)
const isLoadingCreateUser = ref(false)
const isLoadingDeleteAccount = ref(false)

// Sistema de alertas flutuantes (padrão do inventario)
const showSuccessAlert = ref(false)
const showErrorAlert = ref(false)
const alertMessage = ref('')

// Dialog de confirmação
const showDeleteConfirmDialog = ref(false)

// Controle de visibilidade das senhas
const showProfileCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const showNewUserPassword = ref(false)
const showCreateUserCurrentPassword = ref(false)
const showDeleteCurrentPassword = ref(false)

// Dados dos formulários
const profileFormData = reactive({
  nome: '',
  email: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const createUserFormData = reactive({
  nome: '',
  email: '',
  password: '',
  currentPassword: ''
})

const deleteAccountFormData = reactive({
  currentPassword: ''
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

const passwordRules = [
  (v: string) => !!v || 'Senha é obrigatória',
  (v: string) => v.length >= 6 || 'Senha deve ter pelo menos 6 caracteres'
]

const newPasswordRules = [
  (v: string) => !v || v.length >= 6 || 'Nova senha deve ter pelo menos 6 caracteres'
]

const confirmPasswordRules = [
  (v: string) => {
    if (profileFormData.newPassword && !v) {
      return 'Confirme a nova senha'
    }
    if (profileFormData.newPassword && v !== profileFormData.newPassword) {
      return 'Senhas não coincidem'
    }
    return true
  }
]

// Carregar dados do usuário
onMounted(() => {
  profileFormData.nome = authStore.userName
  profileFormData.email = authStore.userEmail
})

// Função para voltar
function goBack() {
  router.go(-1)
}

// Funções para alertas flutuantes (padrão do inventario)
function showSuccessToast(message: string) {
  alertMessage.value = message
  showSuccessAlert.value = true
  setTimeout(() => {
    showSuccessAlert.value = false
  }, 2000)
}

function showErrorToast(message: string) {
  alertMessage.value = message
  showErrorAlert.value = true
  setTimeout(() => {
    showErrorAlert.value = false
  }, 5000)
}

// Função para resetar formulário de criar usuário
function resetCreateUserForm() {
  createUserFormData.nome = ''
  createUserFormData.email = ''
  createUserFormData.password = ''
  createUserFormData.currentPassword = ''
  createUserForm.value?.resetValidation()
}

// FUNÇÃO 1: Atualizar perfil
async function handleUpdateProfile() {
  if (!profileFormValid.value) return

  isLoadingProfile.value = true

  try {
    const profileData: ProfileData = {
      nome: profileFormData.nome,
      email: profileFormData.email,
      currentPassword: profileFormData.currentPassword
    }

    // Se nova senha foi fornecida, incluir no update
    if (profileFormData.newPassword) {
      profileData.newPassword = profileFormData.newPassword
    }

    const response = await profileApi.updateProfile(profileData)

    if (response.success) {
      showSuccessToast(response.message)
      
      // Atualizar dados do usuário na store
      authStore.updateUser({
        nome: profileFormData.nome,
        email: profileFormData.email
      })
      
      // Limpar senhas após sucesso
      profileFormData.currentPassword = ''
      profileFormData.newPassword = ''
      profileFormData.confirmPassword = ''
    }

  } catch (error: any) {
    console.error('Erro ao salvar perfil:', error)
    let errorMsg = 'Erro ao salvar perfil. Tente novamente.'
    
    if (error.message) {
      if (error.message.toLowerCase().includes('senha atual incorreta')) {
        errorMsg = 'Senha atual incorreta'
      } else if (error.message.toLowerCase().includes('email já está cadastrado') || 
                 error.message.toLowerCase().includes('email já existe')) {
        errorMsg = 'Email já existente'
      } else {
        errorMsg = error.message
      }
    } else if (error.success === false) {
      errorMsg = error.message || 'Erro ao salvar perfil'
    }
    
    showErrorToast(errorMsg)
  } finally {
    isLoadingProfile.value = false
  }
}

// FUNÇÃO 2: Criar usuário
async function handleCreateUser() {
  if (!createUserFormValid.value) return

  isLoadingCreateUser.value = true

  try {
    const userData: CreateUserData = {
      nome: createUserFormData.nome,
      email: createUserFormData.email,
      password: createUserFormData.password,
      currentPassword: createUserFormData.currentPassword
    }

    const response = await profileApi.createUser(userData)

    if (response.success) {
      showSuccessToast(response.message)
      resetCreateUserForm()
      activeTab.value = 'profile' // Voltar para aba do perfil
    }

  } catch (error: any) {
    console.error('Erro ao criar usuário:', error)
    let errorMsg = 'Erro ao criar usuário. Tente novamente.'
    
    if (error.message) {
      // Verifica se é erro de email já existente (seguindo padrão do CATMAT)
      if (error.message.toLowerCase().includes('email já está cadastrado') || 
          error.message.toLowerCase().includes('email já existe')) {
        errorMsg = 'Email já existente'
      } else if (error.message.toLowerCase().includes('senha atual incorreta')) {
        errorMsg = 'Senha atual incorreta'
      } else if (error.message.toLowerCase().includes('nome') && error.message.toLowerCase().includes('obrigatório')) {
        errorMsg = 'Nome é obrigatório'
      } else if (error.message.toLowerCase().includes('email') && error.message.toLowerCase().includes('obrigatório')) {
        errorMsg = 'Email é obrigatório'
      } else if (error.message.toLowerCase().includes('senha') && error.message.toLowerCase().includes('obrigatório')) {
        errorMsg = 'Senha é obrigatória'
      } else if (error.message.toLowerCase().includes('email') && error.message.toLowerCase().includes('válido')) {
        errorMsg = 'Email deve ser válido'
      } else if (error.message.toLowerCase().includes('senha') && error.message.toLowerCase().includes('caracteres')) {
        errorMsg = 'Senha deve ter pelo menos 6 caracteres'
      } else {
        errorMsg = error.message
      }
    } else if (error.success === false) {
      errorMsg = error.message || 'Erro ao criar usuário'
    }
    
    showErrorToast(errorMsg)
  } finally {
    isLoadingCreateUser.value = false
  }
}

// FUNÇÃO 3: Confirmar exclusão de conta (abre dialog)
function confirmDeleteAccount() {
  if (!deleteAccountFormValid.value) return
  showDeleteConfirmDialog.value = true
}

// FUNÇÃO 4: Excluir conta (executar após confirmação)
async function handleDeleteAccount() {
  isLoadingDeleteAccount.value = true

  try {
    const deleteData: DeleteAccountData = {
      currentPassword: deleteAccountFormData.currentPassword
    }

    const response = await profileApi.deleteAccount(deleteData)

    if (response.success) {
      showSuccessToast(response.message)
      
      // Logout imediato após delay para mostrar mensagem
      setTimeout(async () => {
        await authStore.logout()
        router.replace('/login')
      }, 1000)
    }

  } catch (error: any) {
    console.error('Erro ao excluir conta:', error)
    let errorMsg = 'Erro ao excluir conta. Tente novamente.'
    
    if (error.message) {
      if (error.message.toLowerCase().includes('senha atual incorreta')) {
        errorMsg = 'Senha atual incorreta'
      } else {
        errorMsg = error.message
      }
    } else if (error.success === false) {
      errorMsg = error.message || 'Erro ao excluir conta'
    }
    
    showErrorToast(errorMsg)
  } finally {
    isLoadingDeleteAccount.value = false
    showDeleteConfirmDialog.value = false
  }
}
</script>

<style scoped>
.v-card {
  border-radius: 12px;
}

.header-blue {
  background: linear-gradient(135deg, #1887B4 0%, #0B4D66 100%);
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.white--text {
  color: white !important;
}

.header-blue .v-icon {
  margin-top: 2px;
  font-size: 32px;
}

.tabs-container {
  background: white !important;
  border-bottom: 3px solid #e0e0e0 !important;
}

:deep(.tabs-container .v-tab) {
  text-transform: none !important;
  font-weight: 500 !important;
  color: #666 !important;
  border-bottom: 3px solid transparent !important;
  transition: all 0.3s ease !important;
}

:deep(.tabs-container .v-tab.v-tab--selected) {
  color: #1887B4 !important;
  border-bottom: 3px solid #1887B4 !important;
}

:deep(.tabs-container .v-tab:hover) {
  color: #1887B4 !important;
}

:deep(.v-text-field .v-field) {
  border-radius: 6px !important;
  background: white !important;
}

:deep(.v-text-field .v-field:hover) {
  background: #f9f9f9 !important;
}

:deep(.v-text-field .v-field--focused) {
  border-color: #1887B4 !important;
}

.delete-icon-container {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #ffebee;
}

.dialog-header {
  background: linear-gradient(135deg, #c41e3a 0%, #8B0000 100%) !important;
}

.dialog-header-blue {
  background: linear-gradient(135deg, #1887B4 0%, #0B4D66 100%) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
}

.bg-error {
  background-color: #c41e3a !important;
}

.white--text {
  color: white !important;
}

.dialog-card {
  border-radius: 8px !important;
}

.btn-excluir {
  background-color: #FF9800 !important;
  color: white !important;
  text-transform: none !important;
  font-weight: 500 !important;
}

.content-area {
  min-height: 600px !important;
  padding: 32px !important;
}

.v-btn {
  text-transform: none;
  font-weight: 500;
}

.gap-3 {
  gap: 12px;
}

.v-tabs-window-item {
  margin-top: 0;
}

/* Alertas flutuantes (padrão do inventario) */
.floating-alert {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  width: auto;
  max-width: 400px;
}
</style>