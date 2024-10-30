<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field class="mb-2 mt-8" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do item"
      variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="minimumStock" :rules="[...requiredRule, ...numberRule]"
      label="Definir Estoque Mínimo" variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="unit" :rules="[...requiredRule, ...maxLengthRule]" label="Unidade" variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="catmat" :rules="[...requiredRule, ...numberRule]" label="Código CATMAT"
      variant="outlined" required></v-text-field>
    <v-select v-model="chosenGroup" :rules="requiredRule" :items="group" label="Grupo" variant="outlined"></v-select>
    <v-switch v-model="isControlled" color="primary" label="Remédio Controlado" inset></v-switch>
    <v-textarea class="mb-2" v-model="completeDesc" label="Descrição Completa" variant="outlined"></v-textarea>
    <v-textarea class="mb-2" v-model="additionalDesc" :rules="maxLengthRule" label="Descrição Complementar" variant="outlined"></v-textarea>
    <v-textarea class="mb-2" v-model="legislation" :rules="maxLengthRule" label="Legislação/Regulamentação" variant="outlined"></v-textarea>
    <v-textarea class="mb-2" v-model="note" :rules="maxLengthRule" label="Observação" variant="outlined"></v-textarea>

    <v-row justify="space-between">
      <v-col cols="12" md="2" sm="3">
        <v-btn color="grey" @click="cancel" block>
          Cancelar
        </v-btn>
      </v-col>
      <v-col cols="12" md="2" sm="3">
        <v-btn color="primary" type="submit" :loading="loading" block>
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
      group: ['Equipamento médico', 'Medicamento humano', 'Medicamento veterinário'],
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
      this.$router.push('/item')
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();

      if (valid) {
        let itemType = '';
        switch (this.chosenGroup) {
          case 'Equipamento médico':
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
