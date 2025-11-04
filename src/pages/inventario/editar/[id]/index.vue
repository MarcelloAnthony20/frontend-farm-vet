<template>
  <div class="inventory-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Editar Item</h1>
        <p class="page-subtitle">Altere as informações do item conforme necessário</p>
      </div>
    
      <!-- Conteúdo Principal -->
      <div class="content-card">
        <div class="form-container">
          <v-form ref="form" @submit.prevent="submitForm">
            <!-- Restante do formulário -->
            <v-text-field 
              data-testid="name-field" 
              class="mb-2" 
              v-model="name" 
              :rules="isLinkedToMovimentacao ? [] : [...requiredRule, ...maxLengthRule]" 
              :disabled="isLinkedToMovimentacao"
              label="Nome do item"
              variant="outlined"
              density="comfortable"
            />
            
            <!-- Mensagem de bloqueio do campo nome -->
            <div v-if="isLinkedToMovimentacao" class="blocked-field-message mb-4">
              <v-icon color="warning" size="small" class="mr-2">mdi-lock</v-icon>
              <span class="text-caption text-warning">
                Este item não pode ter o nome editado, pois está vinculado a uma movimentação que depende de seu nome.
              </span>
            </div>
            
            <v-text-field 
              data-testid="minimum-stock-field" 
              class="mb-4" 
              v-model="minimumStock" 
              :rules="[...requiredRule, ...numberRule]"
              label="Definir Estoque Mínimo" 
              variant="outlined"
              density="comfortable"
            />
            
            <v-autocomplete 
              data-testid="unit-field" 
              class="mb-4" 
              v-model="unit" 
              :items="units" 
              :rules="requiredRule" 
              label="Unidade" 
              variant="outlined"
              density="comfortable"
            />

            <v-text-field 
              class="mb-4" 
              v-model="catmat" 
              :rules="catmatRules" 
              label="Código CATMAT"
              variant="outlined" 
              required
              density="comfortable"
            />
            
            <v-select 
              data-testid="group-field" 
              v-model="chosenGroup" 
              :rules="requiredRule" 
              :items="group" 
              label="Grupo" 
              variant="outlined"
              class="mb-4"
              density="comfortable"
            />
            
            <v-switch 
              data-testid="controlled-switch" 
              v-model="isControlled" 
              color="primary" 
              label="Remédio Controlado" 
              inset
              class="mb-4"
            />
            
            <v-textarea 
              class="mb-4" 
              v-model="completeDesc" 
              :rules="requiredRule" 
              label="Descrição Completa" 
              variant="outlined"
              density="comfortable"
              rows="3"
            />
            
            <v-textarea 
              class="mb-4" 
              v-model="additionalDesc" 
              :rules="maxLengthRule" 
              label="Descrição Complementar"
              variant="outlined"
              density="comfortable"
              rows="3"
            />
            
            <v-textarea 
              class="mb-4" 
              v-model="legislation" 
              :rules="maxLengthRule" 
              label="Legislação/Regulamentação"
              variant="outlined"
              density="comfortable"
              rows="3"
            />
            
            <v-textarea 
              class="mb-4" 
              v-model="note" 
              :rules="maxLengthRule" 
              label="Observação" 
              variant="outlined"
              density="comfortable"
              rows="3"
            />

            <!-- Botões de ação -->
            <div class="action-buttons mt-6">
              <v-btn 
                color="grey" 
                @click="cancel" 
                variant="outlined"
                class="cancel-btn"
                size="large"
              >
                Cancelar
              </v-btn>
              
              <v-btn 
                data-testid="submit-button" 
                color="success" 
                type="submit" 
                :loading="loading"
                class="save-btn"
                size="large"
              >
                Salvar alterações
              </v-btn>
            </div>
          </v-form>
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
      Alterações salvas com sucesso!
  </v-alert>

  <v-alert
      v-if="showErrorMessage"
      type="error"
      dismissible
      class="mb-3 floating-alert"
      dense
    >
    {{ errorMessage || 'Ocorreu um erro ao salvar as alterações.' }}
  </v-alert>
</template>

<script>
import apiItem from '@/services/apiItem';

export default {
  data() {
    return {
      id: this.$route.params.id,
      name: '',
      minimumStock: '',
      catmat: '',
      chosenGroup: '',
      isControlled: false,
      completeDesc: '',
      additionalDesc: '',
      legislation: '',
      note: '',
      group: ['Material', 'Medicamento humano', 'Medicamento veterinário'],
      loading: false,
      originalData: {},
      showSuccessMessage: false,
      showErrorMessage: false,
      errorMessage: '',
      isLinkedToMovimentacao: false,
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      units: [
        'AM 1.00 ML', 'AM 10.00 ML', 'AM 2.00 ML', 'AM 2.50 ML', 'AM 20.00 ML', 'AM 3.00 ML', 'AM 4.00 ML', 'AM 5.00 ML', 'BIS 15.00 G', 'BOL 100.00 ML', 'BOL 250.00 ML', 'BOL 500.00 ML', 'CX 100.00 UN', 'CX 3.00 UN', 'CX 50.00 UN', 'EMB 100.00 UN', 'EMB 4.50 KG', 'EMB 500.00 G', 'ENV', 'FR 1.00 L', 'FR 1.00 ML', 'FR 10.00 ML', 'FR 100.00 ML', 'FR 1000.00 ML', 'FR 15.00 ML', 'FR 150.00 ML', 'FR 2.00 ML', 'FR 20.00 ML', 'FR 200.00 G', 'FR 250.00 ML', 'FR 3.00 ML', 'FR 30.00 ML', 'FR 5.00 ML', 'FR 50.00 ML', 'FR 500.00 ML', 'FR-AM', 'G', 'GL 5.00 L', 'FR 300G', 'M', 'PAR', 'PCT 100.00 UN', 'PCT 50.00 UN', 'PCT 500.00 UN', 'POTE 350.00 G', 'POTE 700.00 G', 'RO 1.00 UN', 'RO 1.80 M', 'RO 10.00 M', 'RO 100.00 M', 'RO 15.00 M', 'RO 25.00 M', 'RO 4.50 M', 'RO 91.00 M', 'SAC 8.00 G', 'SER 30.00 G', 'TAB', 'UN'
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório',
      ],
      disabledFieldRules: [
        // Campos desabilitados não precisam de validação obrigatória
      ],
      catmatRules: [
        v => !!v || 'Este campo é obrigatório',
        v => /^\d+$/.test(v) || 'O código CATMAT deve conter apenas dígitos',
        v => v.toString().length === 6 || 'O valor deve conter 6 caracteres numéricos.'
      ],
      maxLengthRule: [
        v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
      ],
    };
  },
  async created() {
    await this.loadItemData();
  },
  methods: {
    async loadItemData() {
      try {
        this.loading = true;
        console.log('Carregando dados do item com ID:', this.id);

        const response = await apiItem.getItemById(this.id);
        console.log('Resposta da API:', response);
        
        if (response && response.status === 'success' && response.data) {
          this.populateForm(response.data);
          this.originalData = { ...response.data };
        } else if (response && response.data) {
          // Fallback caso não tenha o campo status
          this.populateForm(response.data);
          this.originalData = { ...response.data };
        } else {
          console.error('Dados do item não encontrados na resposta');
          this.showErrorMessage = true;
          setTimeout(() => {
            this.showErrorMessage = false;
          }, 3000);
        }
      } catch (error) {
        console.error('Erro ao carregar os dados do item:', error);
        this.showErrorMessage = true;
        setTimeout(() => {
          this.showErrorMessage = false;
        }, 3000);
      } finally {
        this.loading = false;
      }
    },
    populateForm(item) {
      console.log('Dados do item recebidos:', item);
      this.name = item.nome || '';
      this.minimumStock = item.estoque_minimo || '';
      this.unit = item.unidade || '';
      this.catmat = item.catmat || item.codigo_catmat || ''; // Suporte para ambos os campos
      this.chosenGroup = this.mapTipoItemToGroup(item.tipo_item) || '';
      this.isControlled = item.is_controlado || false;
      this.completeDesc = item.descricao_completa || '';
      this.additionalDesc = item.descricao_complementar || '';
      this.legislation = item.legislacao_especifica || '';
      this.note = item.observacao || '';
      this.isLinkedToMovimentacao = item.is_linked_to_movimentacao || false;
      
      console.log('Formulário preenchido com:', {
        name: this.name,
        minimumStock: this.minimumStock,
        unit: this.unit,
        catmat: this.catmat,
        chosenGroup: this.chosenGroup,
        isControlled: this.isControlled,
        isLinkedToMovimentacao: this.isLinkedToMovimentacao
      });
    },
    mapTipoItemToGroup(tipoItem) {
      switch(tipoItem) {
        case 'material': return 'Material';
        case 'farmacologico': return 'Medicamento humano';
        case 'medicamento_vet': return 'Medicamento veterinário';
        default: return 'Material';
      }
    },
    getUpdatedFields() {
      const updatedData = {};
      const currentData = {
        nome: this.name,
        estoque_minimo: parseInt(this.minimumStock) || 0,
        unidade: this.unit,
        catmat: this.catmat,
        tipo_item: this.chosenGroup === 'Material' ? 'material' : 
                   this.chosenGroup === 'Medicamento humano' ? 'farmacologico' : 'medicamento_vet',
        is_controlado: this.isControlled,
        descricao_completa: this.completeDesc,
        descricao_complementar: this.additionalDesc,
        legislacao_especifica: this.legislation,
        observacao: this.note,
      };

      console.log('Dados atuais:', currentData);
      console.log('Dados originais:', this.originalData);

      for (const key in currentData) {
        // Normalizar valores para comparação
        const currentValue = currentData[key];
        const originalValue = this.originalData[key];
        
        // Comparação especial para números
        const areEqual = key === 'estoque_minimo' ? 
          parseInt(currentValue) === parseInt(originalValue) :
          currentValue === originalValue;
          
        if (!areEqual) {
          updatedData[key] = currentValue;
          console.log(`Campo alterado - ${key}: ${originalValue} -> ${currentValue}`);
        }
      }
      
      console.log('Campos para atualizar:', updatedData);
      return updatedData;
    },
    async submitForm() {
      console.log('Iniciando validação do formulário...');
      
      // Debug: verificar os valores dos campos
      console.log('Valores atuais dos campos:', {
        name: this.name,
        minimumStock: this.minimumStock,
        unit: this.unit,
        catmat: this.catmat,
        chosenGroup: this.chosenGroup,
        completeDesc: this.completeDesc
      });

      const { valid } = await this.$refs.form.validate();
      
      console.log('Resultado da validação:', valid);

      if (valid) {
        const updatedFields = this.getUpdatedFields();
        console.log('Campos atualizados:', updatedFields);

        if (Object.keys(updatedFields).length === 0) {
          console.log('Nenhuma alteração a ser salva.');
          return;
        }

        try {
          await apiItem.updateItem(this.id, updatedFields);

          this.showSuccessMessage = true;
          await new Promise(resolve => setTimeout(resolve, 1000));
          this.showSuccessMessage = false; 
          this.$router.push('/inventario');
        } catch (error) {
          console.error('Erro ao salvar as alterações:', error);
          
          // Verificar se é erro de CATMAT duplicado
          if (error.response && error.response.data && error.response.data.message) {
            const backendErrorMessage = error.response.data.message;
            if (backendErrorMessage.includes('código catmat já está sendo usado')) {
              this.errorMessage = 'Este código CATMAT já está sendo usado por outro item.';
            } else {
              this.errorMessage = backendErrorMessage;
            }
          } else {
            this.errorMessage = 'Ocorreu um erro ao salvar as alterações.';
          }
          
          this.showErrorMessage = true;
          setTimeout(() => {
            this.showErrorMessage = false;
            this.errorMessage = '';
          }, 5000);
        }
      } else {
        console.log('Erro na validação do formulário.');
        // Debug: mostrar erros de validação
        this.$nextTick(() => {
          const form = this.$refs.form;
          console.log('Erros de validação:', form.errors);
        });
      }
    },
    cancel() {
      this.$router.push('/inventario');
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

.action-buttons {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.cancel-btn {
  min-width: 120px;
  text-transform: none;
  font-weight: 500;
  color: #666;
  border-color: #ddd;
}

.cancel-btn:hover {
  background-color: #f5f5f5;
  border-color: #bbb;
}

.save-btn {
  min-width: 180px;
  text-transform: none;
  font-weight: 500;
  background-color: #4caf50;
  box-shadow: 0 3px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.2s ease;
}

.save-btn:hover {
  background-color: #45a049;
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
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

/* Container responsivo */
.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

/* Mensagem de campo bloqueado */
.blocked-field-message {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background-color: #fff8e1;
  border: 1px solid #ffcc02;
  border-radius: 6px;
  font-size: 13px;
  color: #f57c00;
}

.blocked-field-message .v-icon {
  margin-right: 8px;
}

/* Campo desabilitado personalizado */
:deep(.v-field--disabled) {
  background-color: #f5f5f5 !important;
  opacity: 0.7;
}

:deep(.v-field--disabled .v-field__input) {
  color: #9e9e9e !important;
}

:deep(.v-field--disabled .v-label) {
  color: #9e9e9e !important;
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
  
  .action-buttons {
    flex-direction: column;
  }
  
  .cancel-btn,
  .save-btn {
    width: 100%;
    min-width: auto;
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


  