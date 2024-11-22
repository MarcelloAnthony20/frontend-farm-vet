<template>
  <v-tabs-window>
    <v-card flat>
      <v-card-text>
        <h2>Itens com Estoque Baixo</h2>
        <v-row class="ma-0" justify="center">
          <v-col class="ma-3 pa-0" cols="12" sm="10">
            <v-container>
              <v-row justify="center">
                <v-col cols="12" v-if="loading" class="mt-4 text-center text-body-1">
                  <v-progress-circular color="primary" indeterminate></v-progress-circular>
                </v-col>
                <v-col cols="12" v-else>
                  <v-table v-if="lowStock.length != 0">
                    <thead>
                      <tr>
                        <th class="text-center">
                          Nome
                        </th>
                        <th class="text-center">
                          Estoque Mínimo
                        </th>
                        <th class="text-center">
                          Quantidade Restante
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(stonks, index) in lowStock" :key="stonks.id" class="text-center">
                        <td>{{ stonks.nome }}</td>
                        <td>{{ stonks.estoque_minimo }}</td>
                        <td>{{ stonks.estoque_restante }}</td>
                      </tr>
                    </tbody>
                  </v-table>
                </v-col>
              </v-row>
            </v-container>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-tabs-window>
</template>

<script>
import apiLote from '@/services/apiLote';

export default {
  data() {
    return {
      loading: false,
      lowStock: [],
    };
  },
  methods: {
    async fetchLowStock() {
      this.loading = true;
      this.lowStock = await apiLote.getLowStockItems()
      this.loading = false;
    },
  },
  mounted() {
    this.fetchLowStock()
  }
}
</script>