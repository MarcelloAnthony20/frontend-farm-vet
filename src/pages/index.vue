<template>
  <v-container>
    <!-- Navigation Tabs -->
    <v-tabs v-model="activeTab" align-tabs="center" color="primary" grow>
      <v-tab>Geral</v-tab>
      <v-tab>Baixo Estoque</v-tab>
      <v-tab>Próximo ao Vencimento</v-tab>
    </v-tabs>

    <v-tabs-window v-model="activeTab">
      <v-tabs-window-item>
        <v-card flat>
          <Dashboard></Dashboard>
        </v-card>
      </v-tabs-window-item>

      <v-tabs-window-item>
        <v-card flat>
          <v-card-text>
            <h2>Itens com Estoque Baixo</h2>

          </v-card-text>
        </v-card>
      </v-tabs-window-item>

      <v-tabs-window-item>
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
import { grey } from 'vuetify/util/colors';
import apiLote from '@/services/apiLote';
import apiItem from '@/services/apiItem';
import Dashboard from '@/components/Dashboard.vue';


export default{
  components:{
    Dashboard
  },

  data() {
      return {
        activeTab: 0,
      };
  
    },
}  
</script>

<style scoped></style>
