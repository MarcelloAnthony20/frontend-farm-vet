<template>
  <div class="item-viewer-content">
    <div v-if="loading" class="loading-container">
      <v-progress-circular
        color="primary"
        indeterminate
        size="64"
      />
    </div>

    <div v-else>
      <v-row>
        <!-- Coluna Esquerda -->
        <v-col cols="12" md="6">
          <div class="info-section">
            <div class="section-title">
              <v-icon color="primary" class="mr-2">mdi-information</v-icon>
              Informações Básicas
            </div>
            
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Estoque Mínimo</div>
                <div class="info-value">{{ item.estoque_minimo || '—' }}</div>
              </div>
              
              <div class="info-item">
                <div class="info-label">CATMAT</div>
                <div class="info-value">{{ item.codigo_catmat || item.catmat || '—' }}</div>
              </div>
              
              <div class="info-item">
                <div class="info-label">Unidade</div>
                <div class="info-value">{{ item.unidade || '—' }}</div>
              </div>
              
              <div class="info-item">
                <div class="info-label">Grupo</div>
                <div class="info-value">{{ item.tipo_item || '—' }}</div>
              </div>
            </div>
          </div>

          <div class="info-section mt-4">
            <div class="section-title">
              <v-icon color="primary" class="mr-2">mdi-cog</v-icon>
              Configurações
            </div>
            
            <div class="switches-container">
              <div class="switch-item">
                <v-icon :color="item.is_controlado ? 'warning' : 'grey'" class="mr-2">
                  {{ item.is_controlado ? 'mdi-alert-circle' : 'mdi-circle-outline' }}
                </v-icon>
                <span :class="item.is_controlado ? 'text-warning font-weight-bold' : 'text-grey'">
                  Remédio Controlado
                </span>
              </div>
              
              <div class="switch-item">
                <v-icon :color="item.is_ativo ? 'success' : 'error'" class="mr-2">
                  {{ item.is_ativo ? 'mdi-check-circle' : 'mdi-close-circle' }}
                </v-icon>
                <span :class="item.is_ativo ? 'text-success font-weight-bold' : 'text-error font-weight-bold'">
                  {{ item.is_ativo ? 'Item Ativo' : 'Item Desativado' }}
                </span>
              </div>
            </div>
          </div>
        </v-col>

        <!-- Coluna Direita -->
        <v-col cols="12" md="6">
          <div class="info-section">
            <div class="section-title">
              <v-icon color="primary" class="mr-2">mdi-text-box</v-icon>
              Descrições
            </div>
            
            <div class="description-item">
              <div class="description-label">Descrição Completa</div>
              <div class="description-value">{{ item.descricao_completa || 'Não informado' }}</div>
            </div>

            <div class="description-item">
              <div class="description-label">Descrição Complementar</div>
              <div class="description-value">{{ item.descricao_complementar || 'Não informado' }}</div>
            </div>

            <div class="description-item">
              <div class="description-label">Legislação/Regulamentação</div>
              <div class="description-value">{{ item.legislacao || item.legislacao_especifica || 'Não informado' }}</div>
            </div>

            <div class="description-item">
              <div class="description-label">Observação</div>
              <div class="description-value">{{ item.observacao || 'Não informado' }}</div>
            </div>
          </div>
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ItemViewer',
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      loading: false
    };
  },

};
</script>

<style scoped>
.item-viewer-content {
  padding: 8px 0;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.info-section {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #424242;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 2px solid #e0e0e0;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.info-item {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e8eaf0;
  transition: all 0.2s ease;
}

.info-item:hover {
  border-color: #1887B4;
  box-shadow: 0 2px 8px rgba(24, 135, 180, 0.1);
}

.info-label {
  font-size: 12px;
  font-weight: 600;
  color: #757575;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.info-value {
  font-size: 15px;
  font-weight: 500;
  color: #424242;
}

.switches-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.switch-item {
  background: white;
  padding: 12px 16px;
  border-radius: 6px;
  border: 1px solid #e8eaf0;
  display: flex;
  align-items: center;
  transition: all 0.2s ease;
}

.switch-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.description-item {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e8eaf0;
  margin-bottom: 12px;
  transition: all 0.2s ease;
}

.description-item:hover {
  border-color: #1887B4;
  box-shadow: 0 2px 8px rgba(24, 135, 180, 0.1);
}

.description-item:last-child {
  margin-bottom: 0;
}

.description-label {
  font-size: 12px;
  font-weight: 600;
  color: #757575;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}

.description-value {
  font-size: 14px;
  color: #424242;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
