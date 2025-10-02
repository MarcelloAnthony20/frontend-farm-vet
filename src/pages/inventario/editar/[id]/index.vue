<template>
    <v-form ref="form" @submit.prevent="submitForm">
      <!-- Restante do formulário -->
      <v-text-field data-testid="name-field" class="mb-2 mt-8" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do item"
        variant="outlined"></v-text-field>
      <v-text-field data-testid="minimum-stock-field" class="mb-2" v-model="minimumStock" :rules="[...requiredRule, ...numberRule]"
        label="Definir Estoque Mínimo" variant="outlined"></v-text-field>
      <v-autocomplete data-testid="unit-field" class="mb-2" v-model="unit" :items="units" :rules="requiredRule" label="Unidade" variant="outlined"></v-autocomplete>

      <v-text-field class="mb-2" v-model="catmat" :rules="catmatRules" label="Código CATMAT"
        variant="outlined" required></v-text-field>
      <v-select data-testid="group-field" v-model="chosenGroup" :rules="requiredRule" :items="group" label="Grupo" variant="outlined"></v-select>
      <v-switch data-testid="controlled-switch" v-model="isControlled" color="primary" label="Remédio Controlado" inset></v-switch>
      <v-textarea class="mb-2" v-model="completeDesc" :rules="requiredRule" label="Descrição Completa" variant="outlined"></v-textarea>
      <v-textarea class="mb-2" v-model="additionalDesc" :rules="maxLengthRule" label="Descrição Complementar"
        variant="outlined"></v-textarea>
      <v-textarea class="mb-2" v-model="legislation" :rules="maxLengthRule" label="Legislação/Regulamentação"
        variant="outlined"></v-textarea>
      <v-textarea class="mb-2" v-model="note" :rules="maxLengthRule" label="Observação" variant="outlined"></v-textarea>

      <v-row justify="space-between">
        <v-col cols="12" md="2" sm="3">
          <v-btn color="grey" @click="cancel" block>
            Cancelar
          </v-btn>
        </v-col>
        <v-col cols="12" md="2" sm="3">
          <v-btn data-testid="submit-button" style="padding: 5%;" color="primary" type="submit" :loading="loading" block>
            Salvar alterações
          </v-btn>
        </v-col>
      </v-row>
    </v-form>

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
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      units: [
        'AM 1.00 ML', 'AM 10.00 ML', 'AM 2.00 ML', 'AM 2.50 ML', 'AM 20.00 ML', 'AM 3.00 ML', 'AM 4.00 ML', 'AM 5.00 ML', 'BIS 15.00 G', 'BOL 100.00 ML', 'BOL 250.00 ML', 'BOL 500.00 ML', 'CX 100.00 UN', 'CX 3.00 UN', 'CX 50', 'EMB 100.00 UN', 'EMB 4.50 KG', 'EMB 500.00 G', 'ENV', 'FR 1.00 L', 'FR 1.00 ML', 'FR 10.00 ML', 'FR 100.00 ML', 'FR 1000.00 ML', 'FR 15.00 ML', 'FR 150.00 ML', 'FR 2.00 ML', 'FR 20.00 ML', 'FR 200.00 G', 'FR 250.00 ML', 'FR 3.00 ML', 'FR 30.00 ML', 'FR 5.00 ML', 'FR 50.00 ML', 'FR 500.00 ML', 'FR-AM', 'G', 'GL 5.00 L', 'FR 300G', 'M', 'PAR', 'PCT 100.00 UN', 'PCT 50.00 UN', 'PCT 500.00 UN', 'POTE 350.00 G', 'POTE 700.00 G', 'RO 1.00 UN', 'RO 1.80 M', 'RO 10.00 M', 'RO 100.00 M', 'RO 15.00 M', 'RO 25.00 M', 'RO 4.50 M', 'RO 91.00 M', 'SAC 8.00 G', 'SER 30.00 G', 'TAB', 'UN'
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
      
      console.log('Formulário preenchido com:', {
        name: this.name,
        minimumStock: this.minimumStock,
        unit: this.unit,
        catmat: this.catmat,
        chosenGroup: this.chosenGroup,
        isControlled: this.isControlled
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
          const response = await apiItem.updateItem(this.id, updatedFields);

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
.floating-alert {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  width: auto;
  max-width: 400px;
}
</style>


  