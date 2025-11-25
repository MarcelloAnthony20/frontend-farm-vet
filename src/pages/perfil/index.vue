<template>
  <div class="profile-page">
    <v-container fluid>
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Gerenciar Usuários</h1>
        <p class="page-subtitle">Gerenciar usuários do sistema.</p>
      </div>

      <div class="content-teste">
        <!-- Abas -->
        <v-tabs v-model="activeTab" align-tabs="center" color="primary" grow class="reports-tabs">
          <v-tab value="profile">Editar Perfil</v-tab>
          <v-tab value="create-user">Criar Usuário</v-tab>
          <v-tab value="delete-account">Excluir Conta</v-tab>
        </v-tabs>
        
        <v-tabs-window v-model="activeTab" class="content-card pa-8">
              
              <!-- ABA 1: Editar Perfil -->
              <v-tabs-window-item value="profile">
                <v-row justify="center">
                  <v-col cols="12" md="10" lg="8">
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
                        label="Nome completo"
                        variant="outlined"
                        density="comfortable"
                        :rules="nameRules"
                        required
                        class="mb-4"
                      />

                      <v-text-field
                        v-model="profileFormData.email"
                        label="Email"
                        type="email"
                        variant="outlined"
                        density="comfortable"
                        :rules="emailRules"
                        required
                        class="mb-4"
                      />

                      <h4 class="mb-3 text-grey-darken-2">Alterar senha (opcional)</h4>

                      <v-text-field
                        v-model="profileFormData.newPassword"
                        label="Nova senha (deixe vazio para não alterar)"
                        :type="showNewPassword ? 'text' : 'password'"
                        variant="outlined"
                        density="comfortable"
                        :append-inner-icon="showNewPassword ? 'mdi-eye' : 'mdi-eye-off'"
                        :rules="newPasswordRules"
                        class="mb-4"
                        @click:append-inner="showNewPassword = !showNewPassword"
                      />

                      <v-text-field
                        v-model="profileFormData.confirmPassword"
                        label="Confirmar nova senha"
                        :type="showConfirmPassword ? 'text' : 'password'"
                        variant="outlined"
                        density="comfortable"
                        :append-inner-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
                        :rules="confirmPasswordRules"
                        class="mb-4"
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
                          color="#1887b4"
                          class="text-white"
                          :loading="isLoadingProfile"
                          :disabled="!profileFormValid"
                          prepend-icon="mdi-content-save"
                        >
                          Salvar Alterações
                        </v-btn>
                      </div>
                    </v-form>
                  </v-col>
                </v-row>
              </v-tabs-window-item>

              <!-- ABA 2: Criar Usuário -->
              <v-tabs-window-item value="create-user">
                <v-row justify="center">
                  <v-col cols="12" md="10" lg="8">
                    <div class="text-center mb-6">
                      <v-icon color="success" size="60">mdi-account-plus</v-icon>
                      <h3 class="mt-3">Criar Novo Usuário</h3>
                      <p class="text-grey-darken-1">Adicione um novo usuário ao sistema</p>
                    </div>

                    <v-form ref="createUserForm" v-model="createUserFormValid" @submit.prevent="handleCreateUser">
                      <v-text-field
                        v-model="createUserFormData.nome"
                        label="Nome completo do novo usuário"
                        variant="outlined"
                        density="comfortable"
                        :rules="nameRules"
                        required
                        class="mb-4"
                      />

                      <v-text-field
                        v-model="createUserFormData.email"
                        label="Email do novo usuário"
                        type="email"
                        variant="outlined"
                        density="comfortable"
                        :rules="emailRules"
                        required
                        class="mb-4"
                      />

                      <v-text-field
                        v-model="createUserFormData.password"
                        label="Senha do novo usuário"
                        :type="showNewUserPassword ? 'text' : 'password'"
                        variant="outlined"
                        density="comfortable"
                        :append-inner-icon="showNewUserPassword ? 'mdi-eye' : 'mdi-eye-off'"
                        :rules="passwordRules"
                        required
                        class="mb-4"
                        @click:append-inner="showNewUserPassword = !showNewUserPassword"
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
                  </v-col>
                </v-row>
              </v-tabs-window-item>

              <!-- ABA 3: Excluir Conta -->
              <v-tabs-window-item value="delete-account">
                <v-row justify="center">
                  <v-col cols="12" md="10" lg="8">
                    <div class="text-center mb-6">
                      <div class="delete-icon-container">
                        <v-icon color="error" size="60">mdi-account-remove</v-icon>
                      </div>
                      <h3 class="mt-3 text-error">Excluir Usuário Existente</h3>
                      <p class="text-grey-darken-1">Esta ação é irreversível</p>
                    </div>

                    <v-alert
                      type="warning"
                      variant="tonal"
                      class="mb-4"
                      prepend-icon="mdi-alert-triangle"
                    >
                      <strong>ATENÇÃO!</strong> Ao excluir sua conta:
                      <ul class="mt-2">
                        <li>Todos os seus dados serão permanentemente removidos</li>
                        <li>Você será desconectado imediatamente</li>
                        <li>Esta ação NÃO pode ser desfeita</li>
                      </ul>
                    </v-alert>

                    <v-form @submit.prevent="confirmDeleteAccount">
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
                          prepend-icon="mdi-delete-forever"
                        >
                          Excluir Conta Permanentemente
                        </v-btn>
                      </div>
                    </v-form>
                  </v-col>
                </v-row>
              </v-tabs-window-item>
              
            </v-tabs-window>
      </div>

    <!-- Dialog de confirmação de exclusão -->
    <v-dialog v-model="showDeleteConfirmDialog" max-width="500">
      <v-card class="sector-form-dialog">
        <v-card-title class="dialog-title">
          <div class="d-flex align-center justify-space-between">
            <span>Confirmar Exclusão</span>
            <v-btn
              icon
              variant="text"
              size="small"
              @click="showDeleteConfirmDialog = false"
              :disabled="isLoadingDeleteAccount"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </div>
        </v-card-title>
        
        <v-form ref="deleteAccountForm" v-model="deleteAccountFormValid" @submit.prevent="handleDeleteAccount">
          <v-card-text class="dialog-content">
            <div class="confirmation-message">
              <v-icon size="48" color="error" class="mb-4">mdi-alert-circle-outline</v-icon>
              <p class="text-h6 mb-2">Tem certeza que deseja excluir sua conta?</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                Esta ação irá remover permanentemente todos os seus dados e desconectar você imediatamente.
              </p>
              <p class="text-error font-weight-bold mb-4">Esta ação NÃO pode ser desfeita!</p>
            </div>

            <v-divider class="mb-4"></v-divider>

            <p class="text-caption mb-2">Digite sua senha atual para confirmar:</p>
            <v-text-field
              v-model="deleteAccountFormData.currentPassword"
              label="Sua senha atual"
              :type="showDeleteCurrentPassword ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              :append-inner-icon="showDeleteCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
              :rules="currentPasswordRules"
              required
              @click:append-inner="showDeleteCurrentPassword = !showDeleteCurrentPassword"
            />
          </v-card-text>
          
          <v-card-actions class="dialog-actions pa-4">
            <v-btn 
              color="grey" 
              variant="outlined" 
              @click="showDeleteConfirmDialog = false"
              :disabled="isLoadingDeleteAccount"
            >
              <v-icon start>mdi-close</v-icon>
              CANCELAR
            </v-btn>
            
            <v-spacer />
            
            <v-btn 
              type="submit"
              color="error" 
              variant="flat"
              :loading="isLoadingDeleteAccount"
              :disabled="!deleteAccountFormValid"
            >
              <v-icon start>mdi-delete-forever</v-icon>
              EXCLUIR
            </v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>

    <!-- Dialog de confirmação de criação de usuário -->
    <v-dialog v-model="showCreateUserConfirmDialog" max-width="500px">
      <v-card class="sector-form-dialog">
        <v-card-title class="dialog-title">
          <div class="d-flex align-center justify-space-between">
            <span>Confirmar Criação</span>
            <v-btn
              icon
              variant="text"
              size="small"
              @click="showCreateUserConfirmDialog = false"
              :disabled="isLoadingCreateUser"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </div>
        </v-card-title>

        <v-form ref="confirmCreateUserForm" @submit.prevent="confirmCreateUser">
          <v-card-text class="dialog-content">
            <div class="confirmation-message">
              <v-icon size="48" color="primary" class="mb-4">mdi-account-check</v-icon>
              <p class="text-h6 mb-2">Confirmar novo usuário</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                Para finalizar a criação do novo usuário, por favor confirme sua senha atual.
              </p>
            </div>
            
            <v-text-field
              v-model="createUserFormData.currentPassword"
              label="Sua senha atual"
              :type="showCreateUserCurrentPassword ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              :append-inner-icon="showCreateUserCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
              :rules="currentPasswordRules"
              required
              class="mb-3"
              @click:append-inner="showCreateUserCurrentPassword = !showCreateUserCurrentPassword"
            />
          </v-card-text>

          <v-card-actions class="dialog-actions pa-4">
            <v-btn
              color="grey"
              variant="outlined"
              @click="showCreateUserConfirmDialog = false"
              :disabled="isLoadingCreateUser"
            >
              <v-icon start>mdi-close</v-icon>
              CANCELAR
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn
              color="success"
              type="submit"
              variant="flat"
              :loading="isLoadingCreateUser"
            >
              <v-icon start>mdi-check</v-icon>
              CONFIRMAR
            </v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>

    <!-- Dialog de confirmação de atualização de perfil -->
    <v-dialog v-model="showUpdateProfileConfirmDialog" max-width="500px">
      <v-card class="sector-form-dialog">
        <v-card-title class="dialog-title">
          <div class="d-flex align-center justify-space-between">
            <span>Confirmar Alterações</span>
            <v-btn
              icon
              variant="text"
              size="small"
              @click="showUpdateProfileConfirmDialog = false"
              :disabled="isLoadingProfile"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </div>
        </v-card-title>

        <v-form ref="confirmUpdateProfileForm" @submit.prevent="confirmUpdateProfile">
          <v-card-text class="dialog-content">
            <div class="confirmation-message">
              <v-icon size="48" color="primary" class="mb-4">mdi-account-edit</v-icon>
              <p class="text-h6 mb-2">Confirmar alterações</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                Para salvar as alterações do seu perfil, por favor confirme sua senha atual.
              </p>
            </div>
            
            <v-text-field
              v-model="profileFormData.currentPassword"
              label="Sua senha atual"
              :type="showProfileCurrentPassword ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              :append-inner-icon="showProfileCurrentPassword ? 'mdi-eye' : 'mdi-eye-off'"
              :rules="currentPasswordRules"
              required
              class="mb-3"
              @click:append-inner="showProfileCurrentPassword = !showProfileCurrentPassword"
            />
          </v-card-text>

          <v-card-actions class="dialog-actions pa-4">
            <v-btn
              color="grey"
              variant="outlined"
              @click="showUpdateProfileConfirmDialog = false"
              :disabled="isLoadingProfile"
            >
              <v-icon start>mdi-close</v-icon>
              CANCELAR
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn
              color="success"
              type="submit"
              variant="flat"
              :loading="isLoadingProfile"
            >
              <v-icon start>mdi-check</v-icon>
              CONFIRMAR
            </v-btn>
          </v-card-actions>
        </v-form>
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
  </div>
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
const confirmUpdateProfileForm = ref()

// Estados dos formulários
const profileFormValid = ref(false)
const createUserFormValid = ref(false)
const deleteAccountFormValid = ref(false)
const confirmUpdateProfileFormValid = ref(false)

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
const showCreateUserConfirmDialog = ref(false)
const showUpdateProfileConfirmDialog = ref(false)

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

// FUNÇÃO 1: Atualizar perfil (Abre o modal)
async function handleUpdateProfile() {
  if (!profileFormValid.value) return

  // Limpa a senha atual antes de abrir o modal
  profileFormData.currentPassword = ''
  showUpdateProfileConfirmDialog.value = true
}

// FUNÇÃO 1.1: Confirmar atualização de perfil (Chamada pelo modal)
async function confirmUpdateProfile() {
  if (!profileFormData.currentPassword) return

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
      showUpdateProfileConfirmDialog.value = false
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

// FUNÇÃO 2: Criar usuário (Abre o modal)
async function handleCreateUser() {
  if (!createUserFormValid.value) return
  
  // Limpa a senha atual antes de abrir o modal
  createUserFormData.currentPassword = ''
  showCreateUserConfirmDialog.value = true
}

// FUNÇÃO 2.1: Confirmar criação de usuário (Chamada pelo modal)
async function confirmCreateUser() {
  if (!createUserFormData.currentPassword) return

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
      showCreateUserConfirmDialog.value = false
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
      } else if (error.message.toLowerCase().includes('senha') && error.message.toLowerCase().includes('obrigatória')) {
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
  deleteAccountFormData.currentPassword = ''
  showDeleteConfirmDialog.value = true
}

// FUNÇÃO 4: Excluir conta (executar após confirmação)
async function handleDeleteAccount() {
  if (!deleteAccountFormValid.value) return
  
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

.tabs-container {
  background: white !important;
  border-bottom: 3px solid #e0e0e0 !important;
}

:deep(.tabs-container .v-tab) {
  text-transform: none !important;
  font-weight: 500 !important;
  color: #667 !important;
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

/* Estilos padronizados do modal (igual Setores) */
.sector-form-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.dialog-title {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
  font-size: 20px;
  font-weight: 600;
}

.dialog-title .v-btn {
  color: white;
}

.dialog-content {
  padding: 32px 24px !important;
}

.dialog-actions {
  border-top: 1px solid #e0e0e0;
  background-color: #fafafa;
}

.dialog-actions .v-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  padding: 8px 24px;
}

.dialog-actions .v-btn[color="grey"] {
  border: 2px solid #9e9e9e;
  color: #616161;
}

.dialog-actions .v-btn[color="grey"]:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.dialog-actions .v-btn[color="warning"] {
  background: linear-gradient(135deg, #ff9800 0%, #fb8c00 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="warning"]:hover {
  box-shadow: 0 6px 16px rgba(255, 152, 0, 0.4);
  transform: translateY(-2px);
}

.dialog-actions .v-btn[color="success"] {
  background: linear-gradient(135deg, #4caf50 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="success"]:hover {
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
  transform: translateY(-2px);
}

.dialog-actions .v-btn[color="error"] {
  background: linear-gradient(135deg, #ef5350 0%, #e53935 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(239, 83, 80, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="error"]:hover {
  box-shadow: 0 6px 16px rgba(239, 83, 80, 0.4);
  transform: translateY(-2px);
}

/* Estilos dos campos de formulário */
:deep(.v-field--variant-outlined) {
  background-color: #fafafa;
  border-radius: 8px;
}

:deep(.v-field--variant-outlined .v-field__outline) {
  border-color: #e0e0e0;
}

:deep(.v-field--variant-outlined.v-field--focused .v-field__outline) {
  border-color: #1887b4;
  border-width: 2px;
}

:deep(.v-label) {
  color: #424242;
  font-weight: 500;
}

:deep(.v-field--variant-outlined .v-field__input) {
  padding: 12px 16px;
  font-size: 14px;
}

.confirmation-message {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* New styles from Inventory */
.profile-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: relative; /* Changed from flex to relative to match context */
}

.profile-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(74, 144, 164, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(91, 163, 184, 0.05) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 40px;
  margin-right: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 5;
  width: 95.5%;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.content-teste {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  margin-top: -78px;
  z-index: 2;
  margin-left: 20px;
  padding-top: 100px;
  padding-left: 0%;
  padding-right: 0%;
}

.reports-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0);
  margin-bottom: 0;
  margin-left: 20px;
  margin-right: 20px;
  padding-top: 0px;
  position: relative;
  z-index: 2;
}

.content-card {
  background: white;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  margin-left: 0px;
  margin-right: 0px;
  min-height: 600px;
}

/* Estilos das abas para corresponder ao dashboard */
:deep(.v-tabs) {
  background: white;
  border-radius: 8px 8px 0 0;
}

:deep(.v-tab) {
  text-transform: none;
  font-weight: 500;
  color: #424242;
  transition: all 0.2s ease;
}

:deep(.v-tab--selected) {
  color: #1887B4;
  font-weight: 600;
}

:deep(.v-tabs-window) {
  background: white;
}

:deep(.v-tabs-window-item) {
  padding: 0;
}

/* Ajustes para mobile responsivo */
@media (max-width: 768px) {
  .profile-page {
    padding: 10px 0;
  }

  .page-header {
    margin-left: 0px !important;
    margin-right: 0px !important;
    width: auto !important;
    border-radius: 8px;
    position: relative; /* Reset position on mobile */
    top: 0;
  }

  .reports-tabs,
  .content-card,
  .content-teste {
    margin-left: 8px;
    margin-right: 8px;
    border-radius: 8px;
    margin-top: 20px; /* Reset margin on mobile */
    padding-top: 20px;
  }
}
</style>
