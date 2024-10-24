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
import ItemService from '@/services/apiService';  // Importar o serviço que faz as requisições

export default {
  props: {
    itemId: {
      type: Number,
      required: true
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      name: '',
      minimumStock: '',
      unit: '',
      catmat: '',
      chosenGroup: '',
      isControlled: false,
      completeDesc: '',
      additionalDesc: '',
      legislation: '',
      note: '',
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
      ],
    };
  },
  async created() {
    // Carrega os dados do item com base no ID passado via prop
    this.loadItemData(this.itemId);
  },
  methods: {
    async loadItemData(itemId) {
      try {
        const item = await ItemService.getItemById(itemId); // Faz a requisição para buscar o item pelo ID
        this.populateForm(item);  // Preenche o formulário com os dados do item
      } catch (error) {
        console.error('Erro ao carregar os dados do item:', error);
      }
    },
    populateForm(item) {
      this.name = item.nome;
      this.minimumStock = item.estoque_minimo;
      this.unit = item.unidade;
      this.catmat = item.codigo_catmat;
      this.chosenGroup = item.tipo_item;
      this.isControlled = item.is_controlado;
      this.completeDesc = item.descricao_completa;
      this.additionalDesc = item.descricao_complementar;
      this.legislation = item.legislacao_especifica;
      this.note = item.observacao;
    },
    cancel() {
      this.$router.push('/item');  // Redireciona para a listagem de itens
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();  // Valida o formulário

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

        try {
          await ItemService.updateItem(this.itemId, baseData);  // Faz o PUT na API para salvar a edição
          this.$router.push('/item');  // Redireciona para a listagem após salvar
        } catch (error) {
          console.error('Erro ao salvar as alterações:', error);
        }
      } else {
        console.log('Erro na validação do formulário.');
      }
    }
  }
}
</script>

  