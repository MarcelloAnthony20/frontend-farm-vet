<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-text-field class="mb-2 mt-8" v-model="name" :rules="[...requiredRule, ...maxLengthRule]" label="Nome do item"
      variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="minimumStock" :rules="[...requiredRule, ...numberRule]"
      label="Definir Estoque Mínimo" variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="unit" :rules="[...requiredRule, ...maxLengthRule]" label="Unidade"
      variant="outlined"></v-text-field>
    <v-text-field class="mb-2" v-model="catmat" :rules="[...requiredRule, ...numberRule]" label="Código CATMAT"
      variant="outlined" required></v-text-field>
    <v-select v-model="chosenGroup" :rules="requiredRule" :items="group" label="Grupo" variant="outlined"></v-select>
    <v-switch v-model="isControlled" color="primary" label="Remédio Controlado" inset></v-switch>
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
        <v-btn style="padding: 1%;" color="primary" type="submit" :loading="loading" block>
          Salvar alterações
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import ItemService from '@/services/apiService';

export default {
  data() {
    return {
      id: this.$route.params.id, // Captura o ID da rota diretamente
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
      loading: false,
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
    await this.loadItemData(); // Carrega os dados do item ao criar o componente
    },
    methods: {
    async loadItemData() {
      try {
        this.loading = true;
        console.log("Carregando dados do item com ID:", this.id);
        
        const item = await ItemService.getItemById(this.id);
        
        if (item) {
          console.log("Item carregado:", item);
          this.populateForm(item); // Popula o formulário com os dados do item carregado
        } else {
          console.error('Item não encontrado.');
        }
      } catch (error) {
        console.error('Erro ao carregar os dados do item:', error);
      } finally {
        this.loading = false;
      }
    },
    populateForm(item) {
      this.name = item.data.nome || '';
      this.minimumStock = item.data.estoque_minimo || '';
      this.unit = item.data.unidade || '';
      this.catmat = item.data.codigo_catmat || ''; // Certifique-se de que 'codigo_catmat' está no objeto 'item'
      this.chosenGroup = item.data.tipo_item || '';
      this.isControlled = item.data.is_controlado || false;
      this.completeDesc = item.data.descricao_completa || '';
      this.additionalDesc = item.data.descricao_complementar || '';
      this.legislation = item.data.legislacao_especifica || '';
      this.note = item.data.observacao || '';
      
      console.log("Formulário populado com dados do item:", {
        name: this.name,
        minimumStock: this.minimumStock,
        unit: this.unit,
        catmat: this.catmat,
        chosenGroup: this.chosenGroup,
        isControlled: this.isControlled,
        completeDesc: this.completeDesc,
        additionalDesc: this.additionalDesc,
        legislation: this.legislation,
        note: this.note,
      });
    },
    cancel() {
      this.$router.push('/inventario');
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();

      if (valid) {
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
          tipo_item: this.chosenGroup === 'Equipamento médico' ? 'material' : 
                    this.chosenGroup === 'Medicamento humano' ? 'farmacologico' : 'medicamento_vet',
        };

        try {
          await ItemService.updateItem(this.id, baseData);
          this.$router.push('/inventario');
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

  