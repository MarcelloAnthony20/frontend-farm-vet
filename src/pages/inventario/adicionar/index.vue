<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <div class="text-h5">Adicionar Item</div>
        <div class="mb-4">Preencha todos os campos abaixo conforme necessário para adicionar um item ao inventário</div>

        <ItemForm @submitForm="handleSubmit" :loading="loading" />
      </v-container>
    </v-col>
  </v-row>

    <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
      {{ snackMessage }}
    </v-snackbar>
    <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
      {{ snackMessage }}
    </v-snackbar>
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
