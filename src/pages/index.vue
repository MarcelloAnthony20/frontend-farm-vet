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
                    Texto explicativo ou descrição que você deseja no final do card.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify">
                    Subtítulo
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Total <br> De Itens</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Texto explicativo ou descrição que você deseja no final do card.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify">
                    Subtítulo
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Baixo <br> Estoque</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Texto explicativo ou descrição que você deseja no final do card.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle class="mt-4 text-align-justify">
                    Subtítulo
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Vencidos</h2>
                  </v-card-title>
                  <v-card-text class="text-align-justify">
                    Texto explicativo ou descrição que você deseja no final do card.
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>

          <div>
            <h5>Itens com Estoque Baixo</h5>
            <v-col cols="12" md="16">
              <v-card class="md-8" title="Item 1" subtitle="500mg" variant="tonal"></v-card>
              <v-card class="mt-2 md-8" title="Item 2" subtitle="900mg" variant="tonal"></v-card>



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

export default {
  data() {
    return {
      activeTab: 0,
      totalInventoryValue: null,
    };

  },

  async mounted() {

    await this.fetchTotalInventoryValue();
  },

  methods: {



    async fetchTotalInventoryValue() {
      try {
        this.totalInventoryValue = await apiLote.getTotalValue();
        console.log(this.totalInventoryValue);
      } catch (error) {
        console.error("Erro ao buscar o valor total do inventário:", error);
      }
    },


    goToLowStockTab() {
      this.activeTab = 1;
    },

    goToAddItem() {
      this.$router.push('/inventario/adicionar')
    }
  },
};
</script>

<style scoped></style>
