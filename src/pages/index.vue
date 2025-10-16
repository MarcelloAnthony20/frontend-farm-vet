<template>
  <v-container>
    <v-tabs v-model="activeTab" align-tabs="center" color="primary" grow>
      <v-tab :value="0">Geral</v-tab>
      <v-tab :value="1">Baixo Estoque</v-tab>
      <v-tab :value="2">Próximo ao Vencimento</v-tab>
    </v-tabs>

    <v-tabs-window v-model="activeTab">
      <v-tabs-window-item :value="0">
        <v-card flat>
          <Dashboard @redirectTo="changeTab" />
        </v-card>
      </v-tabs-window-item>

      <v-tabs-window-item :value="1">
        <v-card flat>
          <v-card-text>
            <LowStock />
          </v-card-text>
        </v-card>
      </v-tabs-window-item>

      <v-tabs-window-item :value="2">
        <v-card flat>
          <v-card-text>
            <h2 class="mb-4">Itens Próximos ao Vencimento</h2>
            <v-data-table
              :headers="expiringItemsHeaders"
              :items="expiringItems"
              :items-per-page="5"
              class="elevation-1 custom-table"
            >
              <template #no-data>
                <div class="text-center pa-4">
                  Nenhum dado disponível ainda.
                </div>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-tabs-window-item>
    </v-tabs-window>
  </v-container>
</template>

<script>
import apiLote from '@/services/apiLote';
import Dashboard from '@/components/Dashboard.vue';
import LowStock from '@/components/LowStock.vue';

export default {
  components: {
    Dashboard,
    LowStock,
  },
  data() {
    return {
      expiringItems: [],
      activeTab: 0,
      expiringItemsHeaders: [
        { title: 'Item', key: 'item', sortable: false },
        { title: 'Lote', key: 'lote', sortable: false },
        { title: 'Validade', key: 'validade', sortable: false },
      ],
    };
  },
  methods: {
    changeTab(tab) {
      this.activeTab = tab;
    },
    async fetchExpiringItems() {
      try {
        const response = await apiLote.getExpiringItems();
        this.expiringItems = response.map(entry => ({
          item: entry.nome || entry.item || 'Desconhecido',
          lote: entry.lote || entry.codigo || 'N/A',
          validade: entry.validade || 'Data inválida',
        }));
      } catch (error) {
        console.error("Erro ao buscar itens próximos ao vencimento:", error);
      }
    },
  },
  watch: {
    activeTab(newVal) {
      if (newVal === 2) {
        this.fetchExpiringItems();
      }
    },
  },
};
</script>

<style>
.custom-table thead th {
  background-color: #0B4D66 !important;
  color: white !important;
  text-align: center !important;
  width: 33.33%;
  vertical-align: middle !important;
}

.custom-table thead th .v-data-table-header__content {
  justify-content: center !important;
  display: flex !important;
  width: 100%;
}

.custom-table tbody td {
  text-align: center;
  width: 33.33%;
}
</style>