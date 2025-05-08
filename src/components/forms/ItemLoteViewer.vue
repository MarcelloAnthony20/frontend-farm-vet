<template>
  <v-row>
    <v-col cols="12">
      <div class="text-h6 mb-4">
        Lotes cadastrados para <strong>{{ item.nome }}</strong>
      </div>

      <v-progress-circular
        v-if="loadingLotes"
        indeterminate
        color="primary"
        class="my-4"
      />

      <v-table v-else-if="lotes.length">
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
                    v-bind="props"
                    @click="abrirDetalhes(lote)"
                  />
                </template>
              </v-tooltip>
              <v-btn icon="mdi-pencil" variant="text" />
            </td>
          </tr>
        </tbody>
      </v-table>

      <p v-else class="mt-4 text-center text-body-1">
        Não há lotes cadastrados para este item.
      </p>
    </v-col>

    <v-dialog v-model="dialogDetalhe" max-width="600">
      <v-card v-if="loteSelecionado">
        <v-btn
          data-testid="btn-fechar-lote"
          icon="mdi-close"
          size="small"
          class="ma-1"
          style="position: absolute; top: 0; right: 0; z-index: 10;"
          @click="dialogDetalhe = false"
        />
        <v-card-title class="headline">
          {{ item.nome }}
        </v-card-title>

        <v-divider />

        <v-card-text>
          <v-row>

            <v-col cols="12" md="6">
              <div class="mb-1"><strong>Data de vencimento:</strong> {{ formatarData(loteSelecionado.data_vencimento) }}</div>
              <div class="mb-1"><strong>Data de recebimento:</strong> {{ formatarData(loteSelecionado.data_de_recebimento) }}</div>
              <div  class="mb-1"><strong>Quantidade:</strong> {{ loteSelecionado.quantidade }}</div>
              <div class="mb-1"><strong>Valor unitário:</strong> {{ formatarValor(loteSelecionado.valor_unitario) }}</div>
              <div  class="mb-1"><strong>Valor total:</strong> {{ formatarValor(loteSelecionado.valor_total) }}</div>
              <div class="mb-1"><strong>Fornecedor:</strong> {{ fornecedor?.nome || '—' }}</div>
              <div class="mt-1">
                <v-chip :color="loteSelecionado.is_ativo ? 'green' : 'red'" variant="flat" size="small">
                  {{ loteSelecionado.is_ativo ? 'Ativo' : 'Inativo' }}
                </v-chip>
              </div>
            </v-col>

            <v-col cols="12" md="6">
              <div><strong>Descrição Completa</strong></div>
              <p class="mb-2">{{ item.descricao_completa }}</p>

              <div><strong>Via de compra:</strong> {{ loteSelecionado.via_compra }}</div>
              <div><strong>Documento de origem:</strong> {{ loteSelecionado.documento_de_origem }}</div>
              <div class="mt-2"><strong>Observação</strong></div>
              <p>{{ item.observacao }}</p>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-row>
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
.text-h6 {
  font-weight: 600;
  font-size: 18px;
}

.v-card-text {
  font-size: 15px;
  line-height: 1.6;
}
</style>
