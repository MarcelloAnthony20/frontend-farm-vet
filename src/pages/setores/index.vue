<template>
  <div class="ma-4">
    <v-container>
      <v-row justify="center">
        <v-col cols="12" sm="8" md="6" align-self="center">
          <v-text-field v-model="search" label="Pesquisar" hide-details></v-text-field>
        </v-col>
        <v-col cols="12" sm="4" md="3" align-self="center">
          <v-btn class="text-none" @click="openForm" color="green" text="Adicionar Setor" variant="flat" block></v-btn>
        </v-col>
      </v-row>
    </v-container>
    <v-table>
  <thead>
    <tr>
      <th class="text-center">Código</th>
      <th class="text-center">Setor</th>
      <!--<th class="text-center">Ações</th>-->
    </tr>
  </thead>
  <tbody>
    <tr v-for="setor in setores" :key="setor.id" class="text-center">
      <td>{{ setor.codigo }}</td>
      <td>{{ setor.nome }}</td>
      <!--
      <td>
        <div class="d-flex justify-center">
          <v-btn icon="mdi-eye" variant="text"></v-btn>
          <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
        </div>
      </td>
      -->
    </tr>
  </tbody>
</v-table>

  </div>

  <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import apiSector from '@/services/apiSector';

export default {
  data() {
    return {
      dialog: false,
      loading: false,
      search: '',
      setores: [],
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: '',
    };
  },
  created() {
    this.loadSetores();
  },
  methods: {
    openForm() {
      this.dialog = true;
    },
    async loadSetores() {
      try {
        const response = await apiSector.getSectors(); 

        if (response && response.data.data && Array.isArray(response.data.data)) {
          this.setores = response.data.data;
        } else {
          this.snackMessage = 'Erro: Dados dos setores estão no formato errado.';
          this.snackbarError = true;
          console.warn('Resposta inesperada:', response);
        }
      } catch (error) {
        console.error('Erro na requisição para carregar setores:', error);
        this.snackMessage = 'Erro ao conectar com o servidor.';
        this.snackbarError = true;
      }
    }
  },
};
</script>

