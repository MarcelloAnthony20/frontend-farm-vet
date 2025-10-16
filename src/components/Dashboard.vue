<template>
  <v-container>
    <v-tabs-window v-model="activeTab">
      <v-tabs-window-item>
        <v-card flat>
          <v-card-text>
            <h2>Visão Geral</h2>
            <v-row>
              <v-col cols="12" md="3">
                <v-card class="mt-8" height="250" variant="tonal">
                  <v-card-subtitle id="total-inventory-value" class="mt-4 text-align-justify font-weight-bold">
                    <span>
                      R$
                      {{
                        totalInventoryValue
                          ? Number(totalInventoryValue).toLocaleString(
                              "pt-BR",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )
                          : "Carregando..."
                      }}
                    </span>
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
                  <v-card-subtitle id="all-items-count" class="mt-4 text-align-justify font-weight-bold">
                    {{ allItemsCount ? allItemsCount : "Carregando..." }}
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
                    {{ lowStockItemCount ? lowStockItemCount : "Carregando..." }}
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
                    {{ totalExiringItems ? totalExiringItems : "Carregando..." }}
                  </v-card-subtitle>
                  <v-card-title class="text-align-justify">
                    <h2>Vencimento</h2>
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
                :subtitle="`Estoque atual: ${item.estoque_restante}`" variant="flat" style="background-color: #F7FAFA;">
              </v-card>

              <div justify="end" align="end" class="mt-5">
                <v-btn @click="goToLowStockTab" variant="flat" style="background-color: #E8EDF2;" rounded="1">
                  Ver todos em Estoque Baixo
                </v-btn>
              </div>
            </v-col>
          </div>

          <v-col cols="12" md="12">
            <v-card class="mt-2 ml-8 mr-8 md-8" variant="outlined"
              style="border-color: #D1DBE5; background-color: #F7FAFA">
              <v-row align="center">
                <v-col cols="12" md="6">
                  <v-card-title>
                    Adicionar Movimentação
                  </v-card-title>

                  <v-card-subtitle class="mb-2">
                    Registre movimentações de entrada ou saída no inventário.
                  </v-card-subtitle>
                </v-col>

                <v-col cols="12" md="6" class="text-right">
                  <v-btn class="ma-2 mr-2" color="green" rounded="xl" @click="goToAddMovement('entrada')">
                    <v-icon left>mdi-arrow-down</v-icon>
                    Movimentação de Entrada
                  </v-btn>
                  <v-btn class="ma-2 mr-6" color="red" rounded="xl" @click="goToAddMovement('saida')">
                    <v-icon left>mdi-arrow-up</v-icon>
                    Movimentação de Saída
                  </v-btn>
                </v-col>
              </v-row>
            </v-card>
          </v-col>
        </v-card>
      </v-tabs-window-item>
    </v-tabs-window>
  </v-container>
</template>

<script>
import apiLote from '@/services/apiLote';
import apiItem from '@/services/apiItem';

export default {
  data() {
    return {
      activeTab: 0,
      totalInventoryValue: null,
      lowStockItems: [],
      totalLowStockItems: [],
      expiringItems: [],
      allItems: "",
      totalExiringItems: 0,
    };
  },

  async mounted() {
    await this.fetchTotalInventoryValue();
    await this.fetchLowStockItems();
    await this.fetchExpiringItems();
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

    async fetchExpiringItems() {
      try {
        const response = await apiLote.getExpiringItems();
        this.expiringItems = response;
        this.totalExiringItems = response.length;
      } catch (error) {
        console.error("Erro ao buscar itens próximos ao vencimento:", error);
      }
    },  

    async fetchAllItems() {
      try {
        const response = await apiItem.searchItemsByName('', 1);
        this.allItems = response.pagination.total_itens;
      } catch (error) {
        console.error("Erro ao buscar todos os itens:", error);
      }
    },

    goToLowStockTab() {
      console.log("miau imau")
      this.$emit('redirectTo', 1);
    },

    /**
     * Redireciona para a página de adicionar movimentação com o tipo pré-selecionado.
     * @param {string} type - O tipo de movimentação ('entrada', 'saida', 'vencimento', 'perda').
     */
    goToAddMovement(type) {
      // Garante que o tipo está em minúsculo e sem acentos
      const map = {
        entrada: 'entrada',
        saida: 'saida',
        vencimento: 'vencimento',
        perda: 'perda'
      };
      const tipo = map[type.toLowerCase()] || 'entrada';
      this.$router.push({ path: '/movimentacao/adicionar', query: { tipo } });
    },
  },

  computed: {
    totalExpiringItems() {
      return this.totalExiringItems;
    },
    lowStockItemCount() {
      return this.totalLowStockItems.length;
    },
    allItemsCount() {
      return this.allItems;
    }
  },
};
</script>
