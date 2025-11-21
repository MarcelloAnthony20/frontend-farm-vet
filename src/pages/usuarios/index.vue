<template>
  <div class="usuarios-page">
    <div class="page-header mb-6">
      <v-row align="center">
        <v-col cols="12" md="8">
          <h1 class="text-h4 font-weight-bold">Gerenciar Usuários</h1>
          <p class="text-body-1 text-grey-darken-1 mt-2">
            Gerencie os usuários gestores do sistema FarmVet
          </p>
        </v-col>
        <v-col cols="12" md="4" class="text-right">
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="dialogCadastro = true"
            size="large"
          >
            Novo Usuário
          </v-btn>
        </v-col>
      </v-row>
    </div>

    <!-- Lista de Usuários -->
    <v-card class="mb-6">
      <v-card-title class="d-flex align-center">
        <v-icon class="mr-2" color="primary">mdi-account-multiple</v-icon>
        Usuários Cadastrados
      </v-card-title>
      
      <v-divider />
      
      <v-data-table
        :headers="headers"
        :items="users"
        :loading="loading"
        class="usuarios-table"
        no-data-text="Nenhum usuário encontrado"
        loading-text="Carregando usuários..."
      >
        <template #item.ativo="{ item }">
          <v-chip
            :color="item.ativo ? 'success' : 'error'"
            :text="item.ativo ? 'Ativo' : 'Inativo'"
            size="small"
          />
        </template>
        
        <template #item.created="{ item }">
          {{ item.created || '-' }}
        </template>
        
        <template #item.actions="{ item }">
          <v-btn
            icon="mdi-pencil"
            size="small"
            variant="text"
            @click="editarUsuario(item)"
          />
        </template>
      </v-data-table>
    </v-card>

    <!-- Dialog de Cadastro/Edição -->
    <v-dialog v-model="dialogCadastro" max-width="600px" persistent>
      <v-card class="user-dialog-card">
        <v-card-title class="dialog-header">
          <div class="dialog-title">
            <v-icon class="mr-2" size="24">mdi-account-plus</v-icon>
            {{ editingUser ? 'Editar Usuário' : 'Novo Usuário' }}
          </div>
        </v-card-title>
        
        <v-divider />
        
        <v-card-text class="pa-6">
          <v-form ref="userForm" v-model="formValid">
            <v-text-field
              v-model="formData.nome"
              label="Nome Completo"
              variant="outlined"
              density="comfortable"
              :rules="nomeRules"
              required
              class="mb-4"
              prepend-inner-icon="mdi-account"
            />
            
            <v-text-field
              v-model="formData.email"
              label="Email"
              type="email"
              variant="outlined"
              density="comfortable"
              :rules="emailRules"
              required
              class="mb-4"
              prepend-inner-icon="mdi-email"
            />
            
            <v-text-field
              v-if="!editingUser"
              v-model="formData.password"
              label="Senha"
              :type="showPassword ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              :rules="passwordRules"
              required
              class="mb-4"
              prepend-inner-icon="mdi-lock"
              :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
              @click:append-inner="showPassword = !showPassword"
            />
            
            <v-switch
              v-if="editingUser"
              v-model="formData.ativo"
              label="Usuário Ativo"
              color="primary"
              hide-details
              class="mb-2"
            />
          </v-form>
          
          <!-- Mensagem de erro -->
          <v-alert
            v-if="errorMessage"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-4"
          >
            {{ errorMessage }}
          </v-alert>
        </v-card-text>
        
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn
            variant="outlined"
            @click="fecharDialog"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            :disabled="!formValid"
            @click="salvarUsuario"
          >
            {{ editingUser ? 'Salvar' : 'Cadastrar' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import apiUser from '@/services/apiUser'

interface User {
  id: number
  email: string
  nome: string
  ativo: boolean
  created?: string
}

const users = ref<User[]>([])
const loading = ref(false)
const saving = ref(false)
const dialogCadastro = ref(false)
const editingUser = ref<User | null>(null)
const formValid = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')
const userForm = ref()

const formData = reactive({
  nome: '',
  email: '',
  password: '',
  ativo: true
})

const headers = [
  { title: 'Nome', value: 'nome', sortable: true },
  { title: 'Email', value: 'email', sortable: true },
  { title: 'Status', value: 'ativo', sortable: true },
  { title: 'Data Cadastro', value: 'created', sortable: true },
  { title: 'Ações', value: 'actions', sortable: false, width: '100px' }
]

// Regras de validação
const nomeRules = [
  (v: string) => !!v || 'Nome é obrigatório',
  (v: string) => v.length >= 3 || 'Nome deve ter pelo menos 3 caracteres'
]

const emailRules = [
  (v: string) => !!v || 'Email é obrigatório',
  (v: string) => /.+@.+\..+/.test(v) || 'Email deve ser válido'
]

const passwordRules = [
  (v: string) => !!v || 'Senha é obrigatória',
  (v: string) => v.length >= 6 || 'Senha deve ter pelo menos 6 caracteres'
]

// Carregar usuários
const carregarUsuarios = async () => {
  loading.value = true
  try {
    const response = await apiUser.getUsers()
    if (response.success && response.data) {
      users.value = response.data
    }
  } catch (error) {
    console.error('Erro ao carregar usuários:', error)
  } finally {
    loading.value = false
  }
}

// Editar usuário
const editarUsuario = (user: User) => {
  editingUser.value = user
  formData.nome = user.nome
  formData.email = user.email
  formData.password = ''
  formData.ativo = user.ativo
  dialogCadastro.value = true
}

// Salvar usuário
const salvarUsuario = async () => {
  if (!formValid.value) return
  
  saving.value = true
  errorMessage.value = ''
  
  try {
    let response
    
    if (editingUser.value) {
      // Editar usuário existente
      response = await apiUser.updateUser(editingUser.value.id, {
        nome: formData.nome,
        email: formData.email,
        ativo: formData.ativo
      })
    } else {
      // Criar novo usuário
      response = await apiUser.createUser({
        nome: formData.nome,
        email: formData.email,
        password: formData.password
      })
    }
    
    if (response.success) {
      fecharDialog()
      await carregarUsuarios()
    } else {
      errorMessage.value = response.message || 'Erro ao salvar usuário'
    }
  } catch (error: any) {
    console.error('Erro ao salvar usuário:', error)
    errorMessage.value = error.response?.data?.message || 'Erro ao salvar usuário'
  } finally {
    saving.value = false
  }
}

// Fechar dialog
const fecharDialog = () => {
  dialogCadastro.value = false
  editingUser.value = null
  formData.nome = ''
  formData.email = ''
  formData.password = ''
  formData.ativo = true
  errorMessage.value = ''
  showPassword.value = false
  if (userForm.value) {
    userForm.value.resetValidation()
  }
}

// Carregar dados ao montar componente
onMounted(() => {
  carregarUsuarios()
})
</script>

<style scoped>
.usuarios-page {
  padding: 24px;
}

.page-header {
  background: transparent;
}

/* Dialog customizado */
.user-dialog-card {
  border-radius: 12px !important;
}

.dialog-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
}

.dialog-title {
  display: flex;
  align-items: center;
  font-size: 1.25rem;
  font-weight: 600;
}

/* Tabela customizada */
.usuarios-table {
  background: white;
}

:deep(.v-data-table-header) {
  background-color: #f5f5f5;
}

:deep(.v-data-table__th) {
  font-weight: 600;
  color: #424242;
}

/* Campos do formulário */
:deep(.v-text-field .v-field) {
  background: #fafafa;
  border-radius: 8px;
}

:deep(.v-text-field .v-field:focus-within) {
  border-color: #1887B4;
}

:deep(.v-btn) {
  border-radius: 8px !important;
  text-transform: none;
  font-weight: 500;
}
</style>