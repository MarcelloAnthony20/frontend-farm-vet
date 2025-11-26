<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <!-- Restante do formulário -->
    <v-text-field 
      data-testid="name-field" 
      class="mb-4" 
      v-model="name" 
      :rules="[...requiredRule, ...maxLengthRule]" 
      label="Nome do item"
      variant="outlined"
      density="comfortable"
    />
    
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
      :rules="[...requiredRule, ...catmatRule]" 
      label="Código CATMAT"
      variant="outlined" 
      required
      density="comfortable"
      :error="!!catmatError"
      :error-messages="catmatError"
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
          variant="outlined"
          color="grey" 
          @click="$router.push('/inventario')" 
          class="cancel-btn"
          :disabled="loading"
        >
          <v-icon left>mdi-close</v-icon>
          CANCELAR
        </v-btn>
        
        <v-btn 
          variant="flat"
          color="success" 
          type="submit" 
          :loading="loading"
          :disabled="loading"
          class="save-btn"
          size="large"
        >
          <v-icon left>mdi-content-save</v-icon>
          SALVAR
        </v-btn>
      </div>
  </v-form>
</template>

<script>
export default {
  props: {
    initialData: {
      type: Object,
      default: () => ({
        additionalDesc: '',
        catmat: '',
        chosenGroup: '',
        completeDesc: '',
        isControlled: false,
        legislation: '',
        minimumStock: '',
        name: '',
        note: '',
        unit: ''
      })
    },
    loading: {
      type: Boolean,
      default: false
    },
    catmatError: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      ...this.initialData,
      group: ['Material', 'Medicamento humano', 'Medicamento veterinário'],
      units: [
        'AM 1.00 ML', 'AM 10.00 ML', 'AM 2.00 ML', 'AM 2.50 ML', 'AM 20.00 ML', 'AM 3.00 ML', 'AM 4.00 ML', 'AM 5.00 ML', 'BIS 15.00 G', 'BOL 100.00 ML', 'BOL 250.00 ML', 'BOL 500.00 ML', 'CX 100.00 UN', 'CX 3.00 UN', 'CX 50.00 UN', 'EMB 100.00 UN', 'EMB 4.50 KG', 'EMB 500.00 G', 'ENV', 'FR 1.00 L', 'FR 1.00 ML', 'FR 10.00 ML', 'FR 100.00 ML', 'FR 1000.00 ML', 'FR 15.00 ML', 'FR 150.00 ML', 'FR 2.00 ML', 'FR 20.00 ML', 'FR 200.00 G', 'FR 250.00 ML', 'FR 3.00 ML', 'FR 30.00 ML', 'FR 5.00 ML', 'FR 50.00 ML', 'FR 500.00 ML', 'FR-AM', 'G', 'GL 5.00 L', 'FR 300G', 'M', 'PAR', 'PCT 100.00 UN', 'PCT 50.00 UN', 'PCT 500.00 UN', 'POTE 350.00 G', 'POTE 700.00 G', 'RO 1.00 UN', 'RO 1.80 M', 'RO 10.00 M', 'RO 100.00 M', 'RO 15.00 M', 'RO 25.00 M', 'RO 4.50 M', 'RO 91.00 M', 'SAC 8.00 G', 'SER 30.00 G', 'TAB', 'UN'
      ],
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório',
      ],
      maxLengthRule: [
        v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
      ], 
      catmatRule: [
        v => !!v || 'Este campo é obrigatório',
        v => /^\d+$/.test(v) || 'O código CATMAT deve conter apenas dígitos',
        v => v.toString().length === 6 || 'O valor deve conter 6 caracteres numéricos.'
      ]
    };
  },
  watch: {
    catmat() {
      // Limpa o erro quando o usuário modifica o campo
      if (this.catmatError) {
        this.$emit('clearCatmatError');
      }
    }
  },
  methods: {
    cancel() {
      this.$router.push('/inventario')
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();

      if (valid) {
        let itemType = '';
        switch (this.chosenGroup) {
          case 'Material':
            itemType = 'material';
            break;
          case 'Medicamento humano':
            itemType = 'farmacologico';
            break;
          case 'Medicamento veterinário':
            itemType = 'medicamento_vet';
            break;
        }

        const baseData = {
          codigo_catmat: this.catmat,
          descricao_complementar: this.additionalDesc,
          descricao_completa: this.completeDesc,
          estoque_minimo: this.minimumStock,
          is_ativo: true,
          is_controlado: this.isControlled,
          legislacao_especifica: this.legislation,
          nome: this.name,
          observacao: this.note,
          unidade: this.unit,
          tipo_item: itemType,
        }

        this.$emit('submitForm', Object.entries(baseData)
          .reduce((acc, [key, value]) => {
            if (value || key === 'is_controlado') acc[key] = value;
            return acc;
          }, {}));
      } else {
        console.log('Erro na validação do formulário.');
      }
    }
  }
}
</script>

<style scoped>
.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.cancel-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  border: 2px solid #9e9e9e;
  color: #616161;
}

.cancel-btn:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.save-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  background: linear-gradient(135deg, #4caf50 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
}

.save-btn:hover {
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
  transform: translateY(-2px);
}

/* Responsividade */
@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
  }
  
  .cancel-btn,
  .save-btn {
    width: 100%;
    min-width: auto;
  }
}
</style>
