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
          <Dashboard @redirectTo="changeTab"></Dashboard>
        </v-card>
      </v-tabs-window-item>

      <v-tabs-window-item :value="1">
        <v-card flat>
          <v-card-text>
            <LowStock></LowStock>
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
              class="elevation-1"
              item-value="name"
              disable-pagination
              hide-default-footer
            >
              <template #body.prepend>
                <tr>
                  <td class="text-center grey--text"><em>Item</em></td>
                  <td class="text-center grey--text"><em>Lote</em></td>
                  <td class="text-center grey--text"><em>Validade</em></td>
                </tr>
              </template>
              <template #no-data>
                Nenhum dado disponível ainda.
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
import apiItem from '@/services/apiItem';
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
        { text: 'Item', value: 'item' },
        { text: 'Lote', value: 'lote' },
        { text: 'Validade', value: 'validade' },
      ],
    };
  },

  methods: {
    changeTab(tab) {
      console.log("miau");
      this.activeTab = tab;
    },
    async fetchExpiringItems() {
      try {
        const response = await apiLote.getExpiringItems();
        this.expiringItems = response;
      } catch (error) {
        console.error("Erro ao buscar itens próximos ao vencimento:", error);
      }
    },
  },
  watch: {
    activeTab(newVal) {
      if (newVal === 2) {
        console.log("miau");
        this.fetchExpiringItems();
      }
    }
  },
};
</script>

<style scoped></style>
