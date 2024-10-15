<template>
  <div class="ma-4">
    <h1>Adicionar Item</h1>
    <p class="mt-2">Preencha todos os campos abaixo conforme necessário para adicionar um item ao inventário</p>

    <ItemForm @submitForm="handleSubmit" :loading="loading" />

    <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
      {{ snackMessage }}
    </v-snackbar>
    <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
      {{ snackMessage }}
    </v-snackbar>
  </div>
</template>

<script>
import apiService from '@/services/apiService';
import ItemForm from '@/components/forms/ItemForm.vue';

export default {
  components: {
    ItemForm
  },
  data() {
    return {
      loading: false,
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: ''
    }
  },
  methods: {
    async handleSubmit(itemData) {
      this.loading = true;
      apiService.addItem(itemData)
        .then(res => {
          if (res.status == 'error') {
            this.snackMessage = res.message;
            this.snackbarError = true;
          }
          else {
            this.snackMessage = 'Item adicionado com sucesso!';
            this.snackbarSuccess = true;
          }
          this.loading = false;
        });
      
    }
  }
}
</script>
