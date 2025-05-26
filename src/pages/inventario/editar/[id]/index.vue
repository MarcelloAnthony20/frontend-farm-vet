<template>
    <v-form ref="form" @submit.prevent="submitForm">
      <!-- Restante do formulário -->
      <v-text-field data-testid="name-field" class="mb-2 mt-8" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do item"
        variant="outlined"></v-text-field>
      <v-text-field data-testid="minimum-stock-field" class="mb-2" v-model="minimumStock" :rules="[...requiredRule, ...numberRule]"
        label="Definir Estoque Mínimo" variant="outlined"></v-text-field>
      <v-autocomplete data-testid="unit-field" class="mb-2" v-model="unit" :items="units" :rules="requiredRule" label="Unidade" variant="outlined"></v-autocomplete>

      <v-text-field class="mb-2" v-model="catmat" :rules="[...requiredRule, ...numberRule]" label="Código CATMAT"
        variant="outlined" required :disabled="true"></v-text-field>
      <v-select data-testid="group-field" v-model="chosenGroup" :rules="requiredRule" :items="group" label="Grupo" variant="outlined"></v-select>
      <v-switch data-testid="controlled-switch" v-model="isControlled" color="primary" label="Remédio Controlado" inset></v-switch>
      <v-textarea class="mb-2" v-model="completeDesc" label="Descrição Completa" variant="outlined"></v-textarea>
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
    Ocorreu um erro ao salvar as alterações.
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
      units: '',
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

        console.log('Buscando itemId:', lote.itemId, 'para lote:', lote);
        const item = await apiItem.getItemById(this.id);
        
        if (item) {
          this.populateForm(item.data);
          this.originalData = { ...item.data };
        }
      } catch (error) {
        console.error('Erro ao carregar os dados do item:', error);
      } finally {
        this.loading = false;
      }
    },
    populateForm(item) {
      this.name = item.nome || '';
      this.minimumStock = item.estoque_minimo || '';
      this.unit = item.unidade || '';
      this.catmat = item.codigo_catmat || '';
      this.chosenGroup = item.tipo_item || '';
      this.isControlled = item.is_controlado || false;
      this.completeDesc = item.descricao_completa || '';
      this.additionalDesc = item.descricao_complementar || '';
      this.legislation = item.legislacao_especifica || '';
      this.note = item.observacao || '';
    },
    getUpdatedFields() {
      const updatedData = {};
      const currentData = {
        nome: this.name,
        estoque_minimo: this.minimumStock,
        unidade: this.unit,
        codigo_catmat: this.catmat,
        tipo_item: this.chosenGroup === 'Equipamento médico' ? 'material' : 
                   this.chosenGroup === 'Medicamento humano' ? 'farmacologico' : 'medicamento_vet',
        is_controlado: this.isControlled,
        descricao_completa: this.completeDesc,
        descricao_complementar: this.additionalDesc,
        legislacao_especifica: this.legislation,
        observacao: this.note,
      };

      for (const key in currentData) {
        if (currentData[key] !== this.originalData[key]) {
          updatedData[key] = currentData[key];
        }
      }
      return updatedData;
    },
    async submitForm() {
  const { valid } = await this.$refs.form.validate();

  if (valid) {
    const updatedFields = this.getUpdatedFields();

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
            this.showErrorMessage = true;

            setTimeout(() => {
              this.showErrorMessage = false;
            }, 3000);
            console.error('Erro ao salvar as alterações:', error);
          }
        } else {
          console.log('Erro na validação do formulário.');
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


  