<template>
  <div class="lote-viewer-content">
    <div v-if="loadingLotes" class="loading-container">
      <v-progress-circular
        indeterminate
        color="primary"
        size="64"
      />
    </div>

    <div v-else-if="lotes.length > 0" class="lotes-table-container">
      <v-table>
        <thead>
          <tr>
            <th class="text-center">Nome Item</th>
            <th class="text-center">Nº Lote</th>
            <th class="text-center">Quantidade</th>
            <th class="text-center">Data Vencimento</th>
            <th class="text-center">Data Entrada</th>
            <th class="text-center">Valor Unitário (R$)</th>
            <th class="text-center">Valor Total (R$)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="mov in lotes" :key="mov.movimentacao_id">
            <td class="text-center">{{ mov.item_nome || "—" }}</td>
            <td class="text-center">{{ mov.lote?.numero_lote || "—" }}</td>
            <td class="text-center">{{ mov.quantidade || "—" }}</td>
            <td class="text-center">
              {{ formatarData(mov.lote?.data_vencimento) }}
            </td>
            <td class="text-center">{{ formatarData(mov.data) }}</td>
            <td class="text-center">
              {{
                mov.lote?.valor_unitario != null ? mov.lote.valor_unitario : "—"
              }}
            </td>
            <td v-if="mov.tipo === 'entrada'" class="text-center">
              {{ mov.lote?.valor_total != null ? mov.lote.valor_total : "—" }}
            </td>
            <td v-else class="text-center">
              {{
                mov.quantidade != null && mov.lote?.valor_unitario != null
                  ? (mov.quantidade * mov.lote.valor_unitario).toFixed(2)
                  : "—"
              }}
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
        Não há lotes cadastrados para esta movimentação.
      </p>
    </div>
  </div>
</template>

<script>
import apiMovement from "@/services/apiMovement";
import apiItem from "@/services/apiItem";

export default {
  name: "MovimentacaoLoteViewer",
  props: {
    lote: { type: Object, required: true },
  },
  data() {
    return {
      loadingLotes: false,
      lotes: [],
      carregado: false,
      dialogDetalhe: false,
      movSelecionada: null,
    };
  },
  watch: {
    lote: {
      immediate: true,
      handler(novo) {
        if (novo?.id && !this.carregado) this.carregarMovimentacoes();
      },
    },
  },
  methods: {
    async carregarMovimentacoes() {
      this.loadingLotes = true;
      try {
        const res = await apiMovement.getBatchByBatchId(this.lote.id);
        this.lotes = res.data || [];

        for (let i = 0; i < this.lotes.length; i++) {
          const mov = this.lotes[i];
          const itemId = mov?.lote?.item_id || mov?.item_id;
          if (itemId && !mov.item_nome) {
            try {
              const itemRes = await apiItem.getItemById(itemId);
              const itemData = itemRes?.data ?? itemRes;
              mov.item_nome = itemData?.nome || '—';
            } catch (err) {
              console.warn('Não foi possível carregar nome do item id=', itemId, err);
            }
          }
        }
        this.carregado = true;
      } catch (e) {
        console.error("Erro ao buscar movimentações:", e);
      } finally {
        this.loadingLotes = false;
      }
    },
    abrirDetalhes(mov) {
      this.movSelecionada = mov;
      this.dialogDetalhe = true;
    },
    formatarData(iso) {
      if (!iso) return "—";
      const [ano, mes, dia] = iso.split("-");
      return `${dia}/${mes}/${ano}`;
    },
  },
};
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
