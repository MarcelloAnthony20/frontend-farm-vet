<template>
  <div class="inventory-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Adicionar Item</h1>
        <p class="page-subtitle">Preencha todos os campos abaixo conforme necessário para adicionar um item ao inventário</p>
      </div>
    
      <!-- Conteúdo Principal -->
      <div class="content-card">
        <div class="form-container">
          <ItemForm @submitForm="handleSubmit" @clearCatmatError="clearCatmatError" :loading="loading" :catmatError="catmatError" />
        </div>
      </div>
    </v-container>
  </div>

    <v-alert
      v-if="showSuccessMessage"
      type="success"
      dismissible
      class="mb-3 floating-alert"
      dense
    >
      {{ snackMessage }}
  </v-alert>

  <v-alert
      v-if="showErrorMessage"
      type="error"
      dismissible
      class="mb-3 floating-alert"
      dense
    >
    {{ snackMessage }}
  </v-alert>
</template>

<script>
import ItemForm from '@/components/forms/ItemForm.vue';
import apiItem from '@/services/apiItem';

export default {
  components: {
    ItemForm
  },
  data() {
    return {
      loading: false,
      showSuccessMessage: false,
      showErrorMessage: false,
      snackMessage: '',
      catmatError: null
    }
  },
  methods: {
    async handleSubmit(itemData) {
      this.loading = true;
      this.catmatError = null; // Limpa o erro anterior
      
      try {
        const res = await apiItem.addItem(itemData);

        if (res.status === 'error') {
          this.snackMessage = res.message;
          
          // Verifica se é erro de CATMAT já existente
          if (res.message && (res.message.toLowerCase().includes('catmat já existente') || 
                               res.message.toLowerCase().includes('catmat duplicado') ||
                               res.message.toLowerCase().includes('código já existe'))) {
            this.catmatError = 'Catmat já existente';
          }
          
          this.showErrorMessage = true;
          setTimeout(() => {
            this.showErrorMessage = false;
          }, 5000);
        } else {
          this.snackMessage = 'Item adicionado com sucesso!';
          this.showSuccessMessage = true;
          
          setTimeout(() => {
            this.showSuccessMessage = false;
            this.$router.push('/inventario');
          }, 2000);
        }
      } catch (error) {
        this.snackMessage = 'Erro ao adicionar item: Catmat já existente.';
        this.catmatError = 'Catmat já existente';
        this.showErrorMessage = true;
        setTimeout(() => {
          this.showErrorMessage = false;
        }, 5000);
      } finally {
        this.loading = false;
      }
    },
    clearCatmatError() {
      this.catmatError = null;
    }
  }
}
</script>

<style scoped>
.inventory-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
}

.inventory-page::before {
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
  margin-left: 60px;
  margin-right: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: absolute;
  z-index: 5;
  width: 86%;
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

.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  padding-top: 50px;
  margin-top: 60px;
  margin-left: 40px;
  margin-right: 25px;
}

.form-container {
  padding: 40px;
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
  border-color: #1887B4;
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

:deep(.v-textarea .v-field__input) {
  padding: 16px;
}

/* Switch personalizado */
:deep(.v-switch) {
  margin-bottom: 8px;
}

:deep(.v-switch .v-selection-control__wrapper) {
  height: auto;
}

:deep(.v-switch .v-label) {
  font-size: 14px;
  color: #424242;
  margin-left: 12px;
}

/* Botões personalizados */
:deep(.v-btn) {
  text-transform: none;
  font-weight: 500;
}

:deep(.v-btn--variant-elevated) {
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
}

:deep(.v-btn--variant-elevated:hover) {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  transform: translateY(-2px);
}

:deep(.v-btn[color="primary"]) {
  background-color: #4caf50 !important;
}

:deep(.v-btn[color="primary"]:hover) {
  background-color: #45a049 !important;
}

:deep(.v-btn[color="grey"]) {
  color: #666 !important;
  border-color: #ddd !important;
}

:deep(.v-btn[color="grey"]:hover) {
  background-color: #f5f5f5 !important;
  border-color: #bbb !important;
}

/* Container responsivo */
.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

/* Alertas */
.floating-alert {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  width: auto;
  max-width: 400px;
}

/* Responsividade */
@media (max-width: 768px) {
  .page-header {
    margin-left: 0;
    margin-right: 0;
    width: 100%;
    border-radius: 0;
  }
  
  .content-card {
    margin-left: 0;
    margin-right: 0;
    border-radius: 0;
  }
  
  .form-container {
    padding: 24px;
  }
}

@media (min-width: 769px) {
  .page-header {
    margin-left: 60px;
    margin-right: 25px;
    border-radius: 8px;
  }
  
  .content-card {
    margin-left: 40px;
    margin-right: 25px;
    border-radius: 8px;
  }
}
</style>
