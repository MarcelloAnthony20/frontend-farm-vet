<template>
  <div class="ma-4">
    <h1>Adicionar Item</h1>
    <p class="mt-2">Preencha todos os campos abaixo conforme necessário para adicionar um item ao inventário</p>

    <ItemForm @submit="handleSubmit" />

    <v-row justify="space-between">
      <v-col cols="12" md="2" sm="3">
        <CancelButton @cancel="handleCancel" />
      </v-col>
      <v-col cols="12" md="2" sm="3">
        <SaveButton @save="handleSubmit" />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import CancelButton from '@/components/buttons/CancelButton.vue';
import SaveButton from '@/components/buttons/SaveButton.vue';
import ItemForm from '@/components/forms/ItemForm.vue';
import apiService from '@/services/apiService';

export default {
  components: {
    ItemForm,
    SaveButton,
    CancelButton,
  },
  methods: {
    async handleSubmit(itemData) {
      try {
        await apiService.addItem(itemData);
        this.$router.push('/');
        alert('Item adicionado!');
      } catch (err) {
        alert('Erro ao adicionar o item.');
      }
    },
    handleCancel() {
      this.$router.push('/item')
    }
  }
}
</script>
