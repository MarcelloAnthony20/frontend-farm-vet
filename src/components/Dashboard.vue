<template>
  <v-container fluid>
    <div class="content-card">
      <div class="section-header">
        <h2 class="section-title">Visão Geral</h2>
        <hr class="section-separator" />
      </div>
      
      <!-- Stats Cards Row -->
      <div class="stats-grid">
        <div class="stats-card">
          <div class="stats-icon">
            <v-icon size="32" color="#1887B4">mdi-credit-card</v-icon>
          </div>
          <div class="stats-content">
            <div class="stats-value">
              R$ {{ 
                totalInventoryValue 
                  ? Number(totalInventoryValue).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "2.972.408,45"
              }}
            </div>
            <div class="stats-label">Valor Total no Inventário</div>
            <div class="stats-description">Soma total do valor de todos os lotes registrados.</div>
          </div>
        </div>

        <div class="stats-card">
          <div class="stats-icon">
            <v-icon size="32" color="#1887B4">mdi-cube-outline</v-icon>
          </div>
          <div class="stats-content">
            <div class="stats-value">{{ allItemsCount || "572" }}</div>
            <div class="stats-label">Total de Itens</div>
            <div class="stats-description">Número de todos os itens existentes no inventário.</div>
          </div>
        </div>

        <div class="stats-card">
          <div class="stats-icon">
            <v-icon size="32" color="#1887B4">mdi-package-variant</v-icon>
          </div>
          <div class="stats-content">
            <div class="stats-value">{{ lowStockItemCount || "490" }}</div>
            <div class="stats-label">Estoque Baixo</div>
            <div class="stats-description">Quantidade de todos os itens que estão com o estoque baixo.</div>
          </div>
        </div>

        <div class="stats-card">
          <div class="stats-icon">
            <v-icon size="32" color="#1887B4">mdi-clock-alert-outline</v-icon>
          </div>
          <div class="stats-content">
            <div class="stats-value">{{ totalExiringItems || "42" }}</div>
            <div class="stats-label">Vencimento</div>
            <div class="stats-description">Quantidade de itens que já venceram.</div>
          </div>
        </div>
      </div>

      
      <!-- Low Stock Items Section -->
      <div class="section-content">
        <h2 class="section-title section-spaced">Itens com Estoque Baixo</h2>
        <hr class="section-separator" />
        
        <div class="low-stock-grid">
          <div v-for="(item, index) in lowStockItems" :key="index" class="low-stock-item">
            <div class="item-name">{{ item.nome || 'ASD' }}</div>
            <div class="item-stock">Estoque atual: <span class="stock-value">{{ item.estoque_restante || '0' }}</span></div>
          </div>
          
          <!-- Show default items if no data -->
          <div v-if="!lowStockItems.length" class="low-stock-item">
            <div class="item-name">ASD</div>
            <div class="item-stock">Estoque atual: <span class="stock-value">0</span></div>
          </div>
          <div v-if="!lowStockItems.length" class="low-stock-item">
            <div class="item-name">Acepromazina 5 mg</div>
            <div class="item-stock">Estoque atual: <span class="stock-value">17</span></div>
          </div>
          <div v-if="!lowStockItems.length" class="low-stock-item">
            <div class="item-name">Dexametasona 4mg</div>
            <div class="item-stock">Estoque atual: <span class="stock-value">5</span></div>
          </div>
          <div v-if="!lowStockItems.length" class="low-stock-item">
            <div class="item-name">Soro Fisiológico 0.9% 500ml</div>
            <div class="item-stock">Estoque atual: <span class="stock-value">10</span></div>
          </div>
          <div v-if="!lowStockItems.length" class="low-stock-item">
            <div class="item-name">Fio de Sutura Absorvível</div>
            <div class="item-stock">Estoque atual: <span class="stock-value">3</span></div>
          </div>
        </div>

        <div class="section-action">
          <v-btn @click="goToLowStockTab" class="dashboard-cta">
            <v-icon left>mdi-arrow-right</v-icon>
            Ver todos em Estoque Baixo
          </v-btn>
        </div>
      </div>

      <!-- Add Movement Section -->
      <div class="section-content">
        <h2 class="section-title section-spaced">Adicionar Movimentação</h2>
        <hr class="section-separator" />
        
        <div class="movement-content">
          <p class="section-subtitle">
            Registra movimentações de entrada ou saída no inventário.
          </p>
          
          <div class="movement-buttons">
            <v-btn class="action-btn action-btn--primary" @click="goToAddMovement('entrada')">
              <v-icon left>mdi-plus</v-icon>
              Movimentação de Entrada
            </v-btn>
            <v-btn class="action-btn action-btn--muted" @click="goToAddMovement('saida')">
              <v-icon left>mdi-plus</v-icon>
              Movimentação de Saída
            </v-btn>
          </div>
        </div>
      </div>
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
  background: transparent;
  position: relative;
  z-index: 2;
  margin-top: 0px;
  padding: 24px;
  margin-left: 0; 
  margin-right: 0;
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  color: #6b7280;
  font-size: 20px;
  font-weight: 500;
  margin: 0 0 8px 0;
}

.section-spaced {
  margin-top: 40px;
}

.section-subtitle {
  color: #6b7280;
  font-size: 14px;
  margin: 0 0 20px 0;
}

.section-separator {
  border: none;
  border-bottom: 1px solid #e6e9ef;
  margin: 0 0 24px 0;
}

.section-content {
  margin-bottom: 40px;
}

.section-action {
  text-align: right;
  margin-top: 20px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: flex-start;
  gap: 16px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stats-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.stats-icon {
  background: rgba(24, 135, 180, 0.1);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  min-height: 56px;
}

.stats-content {
  flex: 1;
}

.stats-value {
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
  line-height: 1.2;
  margin-bottom: 4px;
}

.stats-label {
  font-size: 16px;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 8px;
}

.stats-description {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.4;
}

/* Low Stock Items */
.low-stock-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.low-stock-item {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-left: 4px solid #ef4444;
}

.item-name {
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 8px;
  font-size: 15px;
}

.item-stock {
  font-size: 14px;
  color: #6b7280;
}

.stock-value {
  font-weight: 600;
  color: #ef4444;
}

/* Movement Section */
.movement-content {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.movement-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}

.dashboard-cta {
  background-color: #1887b4 !important;
  color: white !important;
  min-height: 44px !important;
  padding: 10px 24px !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 16px rgba(24, 135, 180, 0.2) !important;
  text-transform: none !important;
  font-weight: 500 !important;
}

.dashboard-cta:hover {
  background-color: #1576a0 !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(24, 135, 180, 0.3) !important;
}

.action-btn {
  min-height: 48px !important;
  padding: 12px 24px !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1) !important;
  text-transform: none !important;
  color: white !important;
  font-weight: 500 !important;
  min-width: 200px;
}

.action-btn--primary {
  background-color: #1887b4 !important;
}

.action-btn--primary:hover {
  background-color: #1576a0 !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(24, 135, 180, 0.3) !important;
}

.action-btn--muted {
  background-color: #6b7280 !important;
}

.action-btn--muted:hover {
  background-color: #5a6169 !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(107, 114, 128, 0.3) !important;
}

@media (max-width: 768px) {
  .content-card {
    padding: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .low-stock-grid {
    grid-template-columns: 1fr;
  }
  
  .movement-buttons {
    flex-direction: column;
  }
  
  .action-btn {
    min-width: 100%;
  }
}

@media (max-width: 480px) {
  .stats-card {
    flex-direction: column;
    text-align: center;
  }
  
  .stats-icon {
    align-self: center;
  }
}
</style>
