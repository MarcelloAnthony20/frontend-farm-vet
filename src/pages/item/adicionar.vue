<template>
  <div class="ma-4">
    <h1>Adicionar Item</h1>
    <p class="mt-2">Preencha todos os campos abaixo conforme necessário para adicionar um item ao inventário</p>

    <ItemForm @submitForm="handleSubmit" />
  </div>
</template>

<script>
import apiService from '@/services/apiService';
import ItemForm from '@/components/forms/ItemForm.vue';

export default {
  components: {
    ItemForm
  },
  methods: {
    async handleSubmit(itemData) {
      try {
        await apiService.addItem(itemData);
        this.$router.push('/item');
        alert('Item adicionado com sucesso!');
      } catch (err) {
        alert('Erro ao adicionar o item.');
      }
    }
  }
}
</script>
