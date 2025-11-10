<template>
  <div class="lote-viewer-content">
    <div v-if="loadingLotes" class="loading-container">
      <v-progress-circular
        indeterminate
        color="primary"
        size="64"
      />
    </div>

    <div v-else-if="lotes.length" class="lotes-table-container">
      <v-table>
        <thead>
          <tr>
            <th class="text-center">Nº Lote</th>
            <th class="text-center">Quantidade</th>
            <th class="text-center">Vencimento</th>
            <th class="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="lote in lotes" :key="lote.id">
            <td class="text-center">{{ lote.numero_lote }}</td>
            <td class="text-center">{{ lote.quantidade }}</td>
            <td class="text-center">{{ formatarData(lote.data_vencimento) }}</td>
            <td class="text-center">
              <v-tooltip text="Ver detalhes">
                <template #activator="{ props }">
                  <v-btn
                    icon="mdi-eye"
                    variant="text"
                    color="primary"
                    size="small"
                    class="action-btn"
                    v-bind="props"
                    @click="abrirDetalhes(lote)"
                  />
                </template>
              </v-tooltip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon">
        <v-icon size="64" color="grey-lighten-1">mdi-package-variant-closed</v-icon>
      </div>
      <p class="empty-state-text">
        Não há lotes cadastrados para este item.
      </p>
    </div>

    <!-- Modal de Detalhes do Lote -->
    <v-dialog v-model="dialogDetalhe" max-width="700px" persistent>
      <v-card v-if="loteSelecionado" class="lote-detail-dialog">
        <v-card-title class="detail-dialog-title">
          <div class="d-flex align-center">
            <v-icon class="mr-2" size="28">mdi-package-variant</v-icon>
            <span>{{ item.nome }}</span>
          </div>
          <v-btn
            data-testid="btn-fechar-lote"
            icon
            size="small"
            class="close-btn"
            @click="dialogDetalhe = false"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text class="detail-content">
          <v-row>
            <v-col cols="12" md="6">
              <div class="detail-section">
                <div class="detail-item">
                  <div class="detail-label">Data de Vencimento</div>
                  <div class="detail-value">{{ formatarData(loteSelecionado.data_vencimento) }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Data de Recebimento</div>
                  <div class="detail-value">{{ formatarData(loteSelecionado.data_de_recebimento) }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Quantidade</div>
                  <div class="detail-value">{{ loteSelecionado.quantidade }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Valor Unitário</div>
                  <div class="detail-value">{{ formatarValor(loteSelecionado.valor_unitario) }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Valor Total</div>
                  <div class="detail-value">{{ formatarValor(loteSelecionado.valor_total) }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Fornecedor</div>
                  <div class="detail-value">{{ fornecedor?.nome || '—' }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Status</div>
                  <v-chip 
                    :color="loteSelecionado.is_ativo ? 'success' : 'error'" 
                    variant="flat" 
                    size="small"
                    class="status-chip"
                  >
                    {{ loteSelecionado.is_ativo ? 'Ativo' : 'Inativo' }}
                  </v-chip>
                </div>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div class="detail-section">
                <div class="detail-item">
                  <div class="detail-label">Descrição Completa</div>
                  <div class="detail-value">{{ item.descricao_completa || 'Não informado' }}</div>
                </div>

                <div class="detail-item">
                  <div class="detail-label">Via de Compra</div>
                  <div class="detail-value">{{ loteSelecionado.via_compra || 'Não informado' }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Documento de Origem</div>
                  <div class="detail-value">{{ loteSelecionado.documento_de_origem || 'Não informado' }}</div>
                </div>
                
                <div class="detail-item">
                  <div class="detail-label">Observação</div>
                  <div class="detail-value">{{ item.observacao || 'Não informado' }}</div>
                </div>
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import apiLote from '@/services/apiLote'
import apiFornecedor from '@/services/apiSupplier' 

export default {
  name: 'ItemLoteViewer',
  props: {
    item: { type: Object, required: true }
  },
  data() {
    return {
      loadingLotes: false,
      lotes: [],
      carregado: false,

      // detalhes
      dialogDetalhe: false,
      loteSelecionado: null,
      fornecedor: null
    }
  },
  watch: {
    item: {
      immediate: true,
      handler(novo) {
        if (novo?.id && !this.carregado) this.carregarLotes()
      }
    }
  },
  methods: {
    async carregarLotes() {
      this.loadingLotes = true
      try {
        const res = await apiLote.getLotesByItemId(this.item.id)
        this.lotes = res.data
        this.carregado = true
      } catch (e) {
        console.error('Erro ao buscar lotes:', e)
      } finally {
        this.loadingLotes = false
      }
    },
    async abrirDetalhes(lote) {
      this.loteSelecionado = lote
      this.fornecedor = null
      this.dialogDetalhe = true

      if (lote.fornecedor_id) {
        try {
          this.fornecedor = await apiFornecedor.getSupplierById(lote.fornecedor_id)
        } catch (e) {
          console.error('Erro ao buscar fornecedor:', e)
          console.log(e)
        }
      }
    },

    formatarData(iso) {
      if (!iso) return '—'
      const [ano, mes, dia] = iso.split('-')
      return `${dia}/${mes}/${ano}`
    },
    formatarValor(v) {
      if (v === undefined || v === null) return '—'
      return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    }
  }
}
</script>

<style scoped>
.lote-viewer-content {
  padding: 8px 0;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.lotes-table-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.v-table {
  background: white;
}

.v-table thead tr th {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  font-weight: 600;
  font-size: 13px;
  color: #424242;
  padding: 16px 12px;
  border-bottom: 2px solid #e0e0e0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.v-table tbody tr {
  border-bottom: 1px solid #e0e0e0;
  transition: all 0.2s ease;
}

.v-table tbody tr:hover {
  background-color: #f8f9fa;
  transform: translateZ(0);
  box-shadow: inset 0 0 0 1px rgba(24, 135, 180, 0.1);
}

.v-table tbody tr td {
  padding: 12px;
  font-size: 14px;
  color: #424242;
}

.action-btn {
  transition: all 0.2s ease;
}

.action-btn:hover {
  transform: scale(1.1);
}

.empty-state {
  text-align: center;
  padding: 48px 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 8px;
  border: 2px dashed #e0e0e0;
}

.empty-state-icon {
  margin-bottom: 16px;
}

.empty-state-text {
  color: #757575;
  font-size: 15px;
}

/* Modal de Detalhes */
.lote-detail-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.detail-dialog-title {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
  font-size: 20px;
  font-weight: 600;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  color: white !important;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.detail-content {
  padding: 24px;
  background: #fafafa;
}

.detail-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.detail-item {
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.detail-label {
  font-size: 12px;
  font-weight: 600;
  color: #757575;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.detail-value {
  font-size: 15px;
  font-weight: 500;
  color: #424242;
}

.status-chip {
  margin-top: 8px;
}

@media (max-width: 768px) {
  .v-table thead tr th {
    font-size: 11px;
    padding: 12px 8px;
  }
  
  .v-table tbody tr td {
    font-size: 13px;
    padding: 10px 8px;
  }
}
</style>
