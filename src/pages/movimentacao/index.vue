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
            <v-text-field v-model="query" @update:model-value="loadData(query, 1)" hide-details></v-text-field>
          </v-col>
          <v-col cols="12" md="3" align-self="center">
            <v-btn class="text-none" color="green" text="Adicionar Movimentação" variant="flat"
              @click="this.$router.push('/movimentacao/adicionar')" block></v-btn>
          </v-col>
          <v-col>
            <v-table style="border">
              <thead>
                <tr class="custom-head">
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
                <tr v-for="mov in movements" :key="mov.id">
                  <td class="text-center">{{ mov.id }}</td>
                  <td class="text-center">{{ mov.setor.nome }}</td>
                  <td class="text-center">{{ formatDate(mov.data) }}</td>
                  <td class="text-center">
                    <v-btn icon="mdi-eye" variant="text"></v-btn>
                    <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-col>
          <v-col cols="12">
            <v-pagination v-model="page" active-color="blue" :length="maxPage"></v-pagination>
          </v-col>
        </v-row>
      </v-container>
    </v-col>
  </v-row>
</template>

<script>
import apiMovement from '@/services/apiMovement';

export default {
  data() {
    return {
      movements: [],
      page: 1,
      maxPage: 0,
      query: '',
      type: 'Saída',
    };
  },
  methods: {
    formatDate(dateString) {
      const [year, month, day] = dateString.split("-");
      return `${day}/${month}/${year}`;
    },

    async loadData(query, page) {
      apiMovement.searchMovement(query, page).then(res => {
        this.movements = res.data;
        this.maxPage = Math.ceil(res.pagination.total_movimentacao / 10);
      });
    }
  },
  mounted() {
    this.loadData(this.query, this.page);
  }
}
</script>

<style scoped>
.custom-head {
  background-color: #0088B7;
  color: white;
}
</style>
