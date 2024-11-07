<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row>
          <v-col cols="12" sm="6" md="3">
            <v-select v-model="type" :items="['Entrada', 'Perda', 'Saída', 'Vencimento']" variant="outlined"
              hide-details></v-select>
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field v-model="query" @update:model-value="loadData(query, 1, 1)" hide-details></v-text-field>
          </v-col>
          <v-col cols="12" md="3" align-self="center">
            <v-btn class="text-none" color="green" text="Adicionar Movimentação" variant="flat"
              @click="this.$router.push('/movimentacao/adicionar')" block></v-btn>
          </v-col>

          <v-col v-if="loading" class="mt-4 text-center text-body-1">
            <v-progress-circular color="primary" indeterminate></v-progress-circular>
          </v-col>
          <v-col v-else>
            <v-table v-if="movements.length != 0">
              <thead>
                <tr class="custom-head rounded">
                  <th class="text-center">
                    Movimentação ID
                  </th>
                  <th class="text-center">
                    Setor
                  </th>
                  <th class="text-center">
                    Data
                  </th>
                  <th class="text-center">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="mov in pageMovements" :key="mov.id">
                  <td class="text-center">{{ mov.id }}</td>
                  <td class="text-center">{{ mov.setor.nome }}</td>
                  <td class="text-center">{{ formatDate(mov.data) }}</td>
                  <td class="text-center">
                    <v-btn icon="mdi-eye" variant="text" @click="showDetails(mov)"></v-btn>
                    <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
                  </td>
                </tr>
              </tbody>
            </v-table>
            <p v-else-if="errorMessage" class="mt-4 text-center text-body-1">Um erro ocorreu no sistema, tente
              novamente mais tarde</p>
            <p v-else class="mt-4 text-center text-body-1">Não há movimentações cadastradas</p>
          </v-col>
          <v-col v-if="movements.length != 0" cols="12">
            <v-pagination v-model="page" active-color="blue" :length="maxPage"
              @update:model-value="pageChange"></v-pagination>
          </v-col>
        </v-row>
      </v-container>
    </v-col>
  </v-row>

  <MovementDetails ref="movementDetails" :movement="selectedMovement" />
</template>

<script>
import MovementDetails from '@/components/dialogs/MovementDetails.vue';
import apiMovement from '@/services/apiMovement';

export default {
  data() {
    return {
      errorMessage: false,
      loading: false,
      movements: [],
      pageMovements: [],
      page: 1,
      apiPage: 0,
      maxPage: 0,
      query: '',
      type: 'Saída',

      selectedMovement: {}
    };
  },
  methods: {
    formatDate(dateString) {
      const [year, month, day] = dateString.split("-");
      return `${day}/${month}/${year}`;
    },

    async loadData(query, page, isSearch) {
      const apiPage = Math.ceil(page / 6);
      if (this.apiPage != apiPage || isSearch) {
        this.errorMessage = false;
        this.loading = true;

        const res = await apiMovement.searchMovement(query, apiPage);

        if (res.error) {
          this.errorMessage = true;
        } else {
          this.apiPage = apiPage
          this.movements = res.data;
          this.maxPage = Math.ceil(res.pagination.total_movimentacao / 10);
        }
        this.loading = false;
      }
      this.page = page;

      const startIdx = ((page - 1) % 6) * 10;
      this.pageMovements = this.movements.slice(startIdx, startIdx + 10);
    },

    pageChange(page) {
      this.loadData(this.query, page, 0);
    },

    showDetails(movement) {
      this.selectedMovement = movement;
      this.$refs.movementDetails.open();
    }
  },
  mounted() {
    this.loadData(this.query, this.page, 1);
  }
}
</script>


