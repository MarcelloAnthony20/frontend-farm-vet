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
          <v-card-text>
            <h2>Visão Geral</h2>
            <v-row>
              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify font-weight-bold">
                    R$ {{ totalInventoryValue ? totalInventoryValue : "Carregando..." }}
                  </v-card-subtitle>
                  <v-card-title>
                    <h2>Valor Total <br> No Inventário</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Soma total do valor de todos os lotes registrados.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify font-weight-bold">
                    {{ allItemsCount ? allItemsCount: "Carregando..." }}
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Total <br> De Itens</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Número de todos os itens existentes no inventário.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify font-weight-bold">
                    {{ lowStockItemCount ? lowStockItemCount : "Carregando..." }} Itens com estoque baixo
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Baixo <br> Estoque</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Quantidade de todos os itens que estão com o estoque baixo.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify">
                    //
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Vencidos</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Quantidade de itens que já venceram.
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>

          <div>
            <h5>Itens com Estoque Baixo</h5>
            <v-col cols="12" md="16">
              <v-card v-for="(item, index) in lowStockItems" :key="index" class="md-8 mt-2" :title="item.nome"
                :subtitle="`Estoque atual: ${item.estoque_restante}`" variant="tonal">
              </v-card>

              <div justify="end" align="end" class="mt-5">
                <v-btn @click="goToLowStockTab" color="grey" rounded="xl">
                  Ver todos em Estoque Baixo
                </v-btn>
              </div>
            </v-col>
          </div>


          <v-col cols="12" md="12">
            <v-card class="mt-2 ml-8 mr-8 md-8" variant="outlined">
              <v-row>
                <v-col>
                  <v-card-title>
                    Adicionar ao inventário
                  </v-card-title>

                  <v-card-subtitle class="mb-2">
                    Adicione itens rápidamente ao inventário.
                  </v-card-subtitle>
                </v-col>

                <v-col justify="end" align="end">
                  <v-btn class="ma-2 mr-6 mt-6" color="primary" rounded="xl" @click="goToAddItem">Adicionar Item</v-btn>
                </v-col>
              </v-row>
            </v-card>
          </v-col>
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

export default {
  data() {
    return {
      activeTab: 0,
      totalInventoryValue: null,
      lowStockItems: [],
      totalLowStockItems: [],
      allItems: [],
      
    };

  },

  async mounted() {

    await this.fetchTotalInventoryValue();
    await this.fetchLowStockItems();
    await this.fetchAllItems();
  },

  methods: {

    async fetchTotalInventoryValue() {
      try {
        this.totalInventoryValue = await apiLote.getTotalValue();    
      } catch (error) {
        console.error("Erro ao buscar o valor total do inventário:", error);
      }
    },

    async fetchLowStockItems() {
      try {
        const items = await apiLote.getLowStockItems();
        this.lowStockItems = items.slice(0, 2);
        this.totalLowStockItems = items;
      } catch (error) {
        console.error("Erro ao buscar itens com estoque baixo:", error);
      }
    },

    async fetchAllItems(){
      try {
        const items = await apiItem.getItems();
        this.allItems = items;
      } catch (error) {
        console.error("Erro ao buscar todos os itens:", error);
      }
    },


    goToLowStockTab() {
      this.activeTab = 1;
    },

    goToAddItem() {
      this.$router.push('/inventario/adicionar')
    },


  },

  computed: {
    lowStockItemCount() {
      return this.totalLowStockItems.length;
    },

    allItemsCount(){
      return this.allItems.length;
    }
  },

};
</script>

<style scoped></style>
