<template>
  <v-card flat>
    <v-card-text>
      <div class="section-content section-tight">
        <h2 class="section-title">Itens com Estoque Baixo</h2>
        <hr class="section-separator" />

        <div>
          <v-col cols="12">
          <v-row>
            <v-col cols="12" v-if="loading" class="mt-4 text-center text-body-1">
              <v-progress-circular color="primary" indeterminate></v-progress-circular>
            </v-col>

            <v-col cols="12" v-else>
              <v-data-table
                :headers="headers"
                :items="lowStock"
                :items-per-page="5"
                class="elevation-1 custom-table"
              >
                <template #no-data>
                  <div class="text-center pa-4">Nenhum dado disponível ainda.</div>
                </template>
              </v-data-table>
            </v-col>
          </v-row>
        </v-col>
      </div>
    </div>
  </v-card-text>
  </v-card>
</template>

<script>
import apiLote from '@/services/apiLote';

export default {
  data() {
    return {
      loading: false,
      lowStock: [],
      headers: [
        { title: 'Nome', key: 'nome', sortable: false },
        { title: 'Estoque Mínimo', key: 'estoque_minimo', sortable: false },
        { title: 'Quantidade Restante', key: 'estoque_restante', sortable: false },
      ],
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

<style scoped>
.section-title {
  color: #6b7280;
  font-size: 20px;
  font-weight: 500;
  margin: 0 0 8px 0;
  padding-left: 12px;
}

.section-separator {
  border: none;
  border-bottom: 1px solid #e6e9ef;
  margin: 0 0 8px 0;
}

.custom-table thead th {
  background-color: #f5f5f5 !important;
  color: #424242 !important;
  text-align: center !important;
  vertical-align: middle !important;
}

.custom-table tbody td {
  text-align: center;
}

.section-content {
  padding-left: 20px;
  padding-right: 20px;
}

.section-tight {
  margin-top: -4px;
}
</style>