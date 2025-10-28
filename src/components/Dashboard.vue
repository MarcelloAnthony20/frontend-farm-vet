<template>
  <v-container>
    <div class="content-card">
      <div class="section-header">
        <h2 class="section-title">Visão Geral</h2>
        <hr class="section-separator" />
      </div>
      <v-tabs-window v-model="activeTab">
      <v-tabs-window-item>
  <v-card flat class="dashboard-outer-card" style="width:100%">
          <v-card-text>
            <v-row class="dashboard-stats-row">
              <v-col cols="12" md="3">
                <v-card class="mt-4 metric-card" height="250" variant="tonal">
                  <v-card-title>
                    <h2>Valor Total no<br>Inventário</h2>
                  </v-card-title>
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
                  <div class="spacer" />
                  <v-card-text class="text-align-justify">
                    Soma total do valor de todos os lotes registrados.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-4 metric-card" height="250" variant="tonal">
                  <v-card-title class="text-align-justify">
                    <h2>Total De Itens</h2>
                  </v-card-title>
                  <v-card-subtitle id="all-items-count" class="mt-4 text-align-justify font-weight-bold">
                    {{ allItemsCount ? allItemsCount : "Carregando..." }}
                  </v-card-subtitle>
                  <div class="spacer" />
                  <v-card-text class="text-align-justify">
                    Número de todos os itens existentes no inventário.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-4 metric-card" height="250" variant="tonal">
                  <v-card-title class="text-align-justify">
                    <h2>Estoque Baixo</h2>
                  </v-card-title>
                  <v-card-subtitle class="mt-4 text-align-justify font-weight-bold">
                    {{ lowStockItemCount ? lowStockItemCount : "Carregando..." }}
                  </v-card-subtitle>
                  <div class="spacer" />
                  <v-card-text class="text-align-justify">
                    Quantidade de todos os itens que estão com o estoque baixo.
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="3">
                <v-card class="mt-4 metric-card" height="250" variant="tonal">
                  <v-card-title class="text-align-justify">
                    <h2>Vencimento</h2>
                  </v-card-title>
                  <v-card-subtitle class="mt-4 text-align-justify">
                    {{ totalExiringItems ? totalExiringItems : "Carregando..." }}
                  </v-card-subtitle>
                  <div class="spacer" />
                  <v-card-text class="text-align-justify">
                    Quantidade de itens que já venceram.
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>

            <div>
            <h2 class="section-title section-spaced">Itens com Estoque Baixo</h2>
            <hr class="section-separator" />
            <v-col cols="12" md="16">
              <v-card v-for="(item, index) in lowStockItems" :key="index" class="md-8 mt-2 tonal-card" :title="item.nome"
                :subtitle="`Estoque atual: ${item.estoque_restante}`" variant="tonal">
              </v-card>

              <div justify="end" align="end" class="mt-5">
                <v-btn @click="goToLowStockTab" class="dashboard-cta">
                  Ver todos em Estoque Baixo
                </v-btn>
              </div>
            </v-col>
          </div>

            <div>
              <h2 class="section-title section-spaced">Adicionar Movimentação</h2>
              <hr class="section-separator" />
              <v-col cols="12" md="12">
                <v-row align="center" class="mt-2">
                  <v-col cols="12" md="6" class="d-flex align-center">
                    <p class="section-subtitle">
                      Registre movimentações de entrada ou saída no inventário.
                    </p>
                  </v-col>

                  <v-col cols="12" md="6" class="text-right">
                    <v-btn class="ma-2 mr-2 action-btn action-btn--primary" @click="goToAddMovement('entrada')">
                      <v-icon left>mdi-arrow-down</v-icon>
                      Movimentação de Entrada
                    </v-btn>
                    <v-btn class="ma-2 mr-6 action-btn action-btn--muted" @click="goToAddMovement('saida')">
                      <v-icon left>mdi-arrow-up</v-icon>
                      Movimentação de Saída
                    </v-btn>
                  </v-col>
                </v-row>
              </v-col>
            </div>
        </v-card>
      </v-tabs-window-item>
    </v-tabs-window>
    </div>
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

    goToAddMovement(type) {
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

<style scoped>
.content-card {
  background: white;
  border-radius: 8px;
  position: relative;
  z-index: 2;
  margin-top: 0px;
  padding: 24px;
  margin-left: 0; 
  margin-right: 0;
}

.section-header {
  margin-bottom: 8px;
}

.section-title {
  color: #6b7280;
  font-size: 20px;
  font-weight: 500;
  margin: 0 0 8px 0;
}

.section-spaced {
  margin-top: 12px;
}

.section-subtitle {
  color: #6b7280;
  font-size: 14px;
  margin: 0;
}

.section-separator {
  border: none;
  border-bottom: 1px solid #e6e9ef;
  margin: 0 0 0px 0;
}

.dashboard-stats-row {
  display: flex !important;
  width: 100% !important;
  justify-content: flex-start !important;
  flex-wrap: wrap !important;
  margin-bottom: 24px;
}

.dashboard-outer-card {
  width: 100% !important;


}


.metric-card {
  display: flex;
  flex-direction: column;
}
.metric-card .spacer {
  flex: 1 1 auto;
}

.metric-card,
.content-card .v-card,
.dashboard-outer-card .v-card {
  border-radius: 12px !important;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.v-card-subtitle {
  font-size: 24px !important;
  font-weight: 700 !important;
}

.tonal-card {
  border-radius: 12px !important;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.dashboard-cta {
  background-color: #1887b4 !important;
  color: white !important;
  min-height: 44px !important;
  padding: 10px 18px !important;
  border-radius: 8px !important;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.12) !important;
  text-transform: none !important;
}

.dashboard-cta:hover {
  filter: brightness(0.95);
}

.action-btn {
  min-height: 44px !important;
  padding: 10px 16px !important;
  border-radius: 8px !important;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08) !important;
  text-transform: none !important;
  color: white !important;
}
.action-btn--primary {
  background-color: #1887b4 !important;
}
.action-btn--muted {
  background-color: #8c8585 !important;
}
.action-btn:hover { filter: brightness(0.95); }

@media (max-width: 768px) {
  .content-card {
    margin-top: 140px;
    margin-left: 8px;
    margin-right: 8px;
  }
}
</style>
