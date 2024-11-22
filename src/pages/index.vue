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
            <h2>Itens Próximos ao Vencimento</h2>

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
      activeTab: 0,
    };

  },

  methods: {
    changeTab(tab) {
      console.log("miau")
      this.activeTab = tab;
    }
  }
}  
</script>

<style scoped></style>