<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" align-self="center">
            <v-text-field
              v-model="search"
              label="Pesquisar"
              hide-details
              @input="filtrarSetores"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="3" align-self="center">
            <v-btn
              class="text-none"
              @click="openForm"
              color="green"
              text="Adicionar Setor"
              variant="flat"
              block
            ></v-btn>
          </v-col>
        </v-row>
      </v-container>

      <v-table>
        <thead>
          <tr>
            <th class="text-center">Código</th>
            <th class="text-center">Setor</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="setor in pageSetores" :key="setor.id" class="text-center">
            <td>{{ setor.codigo }}</td>
            <td>{{ setor.nome }}</td>
          </tr>
        </tbody>
      </v-table>

      <v-pagination
        v-if="filteredSetores.length"
        v-model="page"
        :length="maxPage"
        @update:model-value="mudarPagina"
        class="mt-4"
        active-color="blue"
      />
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
import apiSector from '@/services/apiSector';

export default {
  data() {
    return {
      dialog: false,
      loading: false,
      search: '',
      setores: [],
      filteredSetores: [],
      pageSetores: [],
      page: 1,
      maxPage: 0,
      itensPorPagina: 10,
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
        this.setores = response;
        this.filtrarSetores();
      } catch (error) {
        console.error('Erro na requisição para carregar setores:', error);
        this.snackMessage = 'Erro ao conectar com o servidor.';
        this.snackbarError = true;
      }
    },
    filtrarSetores() {
      const termo = this.search.toLowerCase();
      this.filteredSetores = this.setores.filter(s =>
        s.nome.toLowerCase().includes(termo)
      );
      this.maxPage = Math.ceil(this.filteredSetores.length / this.itensPorPagina);
      this.page = 1;
      this.atualizarPagina();
    },
    atualizarPagina() {
      const inicio = (this.page - 1) * this.itensPorPagina;
      const fim = inicio + this.itensPorPagina;
      this.pageSetores = this.filteredSetores.slice(inicio, fim);
    },
    mudarPagina(novaPagina) {
      this.page = novaPagina;
      this.atualizarPagina();
    }
  }
};
</script>
