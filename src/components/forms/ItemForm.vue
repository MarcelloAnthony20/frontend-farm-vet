<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field class="mb-2" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do item"
      variant="outlined" data-cy="nome"></v-text-field>

    <v-text-field class="mb-2" v-model="minimumStock" :rules="[...requiredRule, ...numberRule]"
      label="Definir Estoque Mínimo" variant="outlined" data-cy="estoque-minimo"></v-text-field>

    <v-autocomplete class="mb-2" v-model="unit" :items="units" :rules="requiredRule" label="Unidade" variant="outlined" data-cy="unidade"></v-autocomplete>

    <v-text-field
      class="mb-2" v-model="catmat" :rules="[...requiredRule, ...numberRule]" label="Código CATMAT" variant="outlined"
      required data-cy="catmat"></v-text-field>

      <v-select v-model="chosenGroup" :rules="requiredRule" :items="group" label="Grupo" variant="outlined" data-cy="grupo"></v-select>

      <v-switch v-model="isControlled" color="primary" label="Remédio Controlado" inset data-cy="controlado"></v-switch>

      <v-textarea class="mb-2" v-model="completeDesc" :rules="requiredRule" label="Descrição Completa" variant="outlined" data-cy="descricao-completa"></v-textarea>

      <v-textarea class="mb-2" v-model="additionalDesc" :rules="maxLengthRule" label="Descrição Complementar"
        variant="outlined" data-cy="descricao-complementar"></v-textarea>
      <v-textarea class="mb-2" v-model="legislation" :rules="maxLengthRule" label="Legislação/Regulamentação"
        variant="outlined" data-cy="legislacao"></v-textarea>

      <v-textarea class="mb-2" v-model="note" :rules="maxLengthRule" label="Observação" variant="outlined" data-cy="observacao"></v-textarea>

      <v-row justify="space-between">
        <v-col cols="12" md="3" sm="4">
          <v-btn color="grey" @click= "this.$router.push('/inventario')" block>
            Cancelar
          </v-btn>
        </v-col>
        <v-col cols="12" md="3" sm="4">
          <v-btn color="primary" type="submit" :loading="loading" block data-cy="salvar">
            Salvar
          </v-btn>
        </v-col>
      </v-row>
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
    loading: false,
  },
  data() {
    return {
      ...this.initialData,
      group: ['Material', 'Medicamento humano', 'Medicamento veterinário'],
      units: [
        'AM 1.00 ML', 'AM 10.00 ML', 'AM 2.00 ML', 'AM 2.50 ML', 'AM 20.00 ML', 'AM 3.00 ML', 'AM 4.00 ML', 'AM 5.00 ML', 'BIS 15.00 G', 'BOL 100.00 ML', 'BOL 250.00 ML', 'BOL 500.00 ML', 'CX 100.00 UN', 'CX 3.00 UN', 'CX 50', 'EMB 100.00 UN', 'EMB 4.50 KG', 'EMB 500.00 G', 'ENV', 'FR 1.00 L', 'FR 1.00 ML', 'FR 10.00 ML', 'FR 100.00 ML', 'FR 1000.00 ML', 'FR 15.00 ML', 'FR 150.00 ML', 'FR 2.00 ML', 'FR 20.00 ML', 'FR 200.00 G', 'FR 250.00 ML', 'FR 3.00 ML', 'FR 30.00 ML', 'FR 5.00 ML', 'FR 50.00 ML', 'FR 500.00 ML', 'FR-AM', 'G', 'GL 5.00 L', 'FR 300G', 'M', 'PAR', 'PCT 100.00 UN', 'PCT 50.00 UN', 'PCT 500.00 UN', 'POTE 350.00 G', 'POTE 700.00 G', 'RO 1.00 UN', 'RO 1.80 M', 'RO 10.00 M', 'RO 100.00 M', 'RO 15.00 M', 'RO 25.00 M', 'RO 4.50 M', 'RO 91.00 M', 'SAC 8.00 G', 'SER 30.00 G', 'TAB', 'UN'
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
      ]
    };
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
