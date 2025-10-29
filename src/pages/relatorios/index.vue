<template>
  <div class="reports-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Relatórios</h1>
        <p class="page-subtitle">Selecione uma das opções para mostrar os relatórios</p>
      </div>
<div class="content-teste">
      <!-- Abas -->
      <v-tabs v-model="activeTab" align-tabs="center" color="primary" grow class="reports-tabs">
        <v-tab :value="0">Relatório de Entrada</v-tab>
        <v-tab :value="1">Relatório de Saída</v-tab>
        <v-tab :value="2">Relatório de Consumo</v-tab>
      </v-tabs>

      <!-- Conteúdo das Abas -->

      <v-tabs-window v-model="activeTab" class="content-card">
        <v-tabs-window-item :value="0">
          <v-card flat>
            <RelatorioEntrada />
          </v-card>
        </v-tabs-window-item>

        <v-tabs-window-item :value="1">
          <v-card flat>
            <RelatorioSaida />
          </v-card>
        </v-tabs-window-item>

        <v-tabs-window-item :value="2">
          <v-card flat>
            <RelatorioConsumo />
          </v-card>
        </v-tabs-window-item>
      </v-tabs-window>
      </div>
    </v-container>
  </div>

</template>

<script setup lang="ts">
import { ref } from 'vue'
import RelatorioEntrada from '@/components/RelatorioEntrada.vue'
import RelatorioSaida from '@/components/RelatorioSaida.vue'
import RelatorioConsumo from '@/components/RelatorioConsumo.vue'

const activeTab = ref(0)
</script>

<style scoped>
.reports-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.reports-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(74, 144, 164, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(91, 163, 184, 0.05) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-left: 40px !important;
  margin-right: 25px !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 5;
  width:96% !important;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  margin-bottom: 8px;
}
.content-teste{
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  margin-top: -100px;
  z-index: 2;
  margin-left: 20px;
  padding-top: 100px;
  padding-left: 0%;
  padding-right: 0%;


}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.reports-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0);
  margin-bottom: 0;
  margin-left: 20px;
  margin-right: 20px;
  padding-top: 0px;
  position: relative;
  z-index: 2;
}

.content-card {
  background: white;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  margin-left: 0px;
  margin-right: 0px;
  min-height: 600px;
}

/* Garantir que o container do Vuetify não interfira no fundo */
.v-application {
  background-color: #f5f5f5 !important;
}

/* Ajustes específicos para o layout sobreposto */
.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

/* Estilos das abas para corresponder ao dashboard */
:deep(.v-tabs) {
  background: white;
  border-radius: 8px 8px 0 0;
}

:deep(.v-tab) {
  text-transform: none;
  font-weight: 500;
  color: #424242;
  transition: all 0.2s ease;
}

:deep(.v-tab--selected) {
  color: #1887B4;
  font-weight: 600;
}

:deep(.v-tabs-window) {
  background: white;
}

:deep(.v-tabs-window-item) {
  padding: 0;
}

:deep(.v-card) {
  box-shadow: none !important;
  background: transparent !important;
}

/* Ajustes para mobile responsivo */
@media (max-width: 768px) {
  .reports-page {
    padding: 10px 0;
  }

  .page-header {
    margin-left: 0px !important;
    margin-right: 0px !important;
    width: auto !important;
    border-radius: 8px;
  }

  .reports-tabs,
  .content-card,
  .content-teste {
    margin-left: 8px;
    margin-right: 8px;
    border-radius: 8px;
  }
}
</style>
