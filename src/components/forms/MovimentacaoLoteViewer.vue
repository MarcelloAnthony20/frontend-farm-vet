<template>
  <v-row>
    <v-col cols="12">
      <v-card-title class="text-center headline">
        Movimentação dos lotes
        <v-spacer />
      </v-card-title>

      <v-progress-circular
        v-if="loadingMovimentacoes"
        indeterminate
        color="primary"
        class="my-4"
      />

      <v-table v-else-if="lote.length > 0">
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
          <tr v-for="mov in lote" :key="mov.movimentacao_id">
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

      <p v-else class="mt-4 text-center text-body-1">
        Não há lotes registrados para essa movimentação.
      </p>
    </v-col>
  </v-row>
</template>

<script>
import apiMovement from "@/services/apiMovement";

export default {
  name: "MovimentacaoLoteViewer",
  props: {
    lote: { type: Object, required: true },
  },
  data() {
    return {
      loadingMovimentacoes: false,
      movimentacoes: [],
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
      this.loadingMovimentacoes = true;
      try {
        const res = await apiMovement.getBatchByBatchId(this.lote.id);
        this.movimentacoes = res.data;
        this.carregado = true;
      } catch (e) {
        console.error("Erro ao buscar movimentações:", e);
      } finally {
        this.loadingMovimentacoes = false;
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
.text-h6 {
  font-weight: 600;
  font-size: 18px;
}
.v-card-text {
  font-size: 15px;
  line-height: 1.6;
}
thead {
  background-color: #1887b4;
  color: white;
}
.v-table {
  border-collapse: collapse;
  border: none;
  border-radius: 20px;
  border: 0cap;
}
.v-table th,
.v-table td,
.v-table tr {
  border: none;
  border-collapse: collapse;
  padding: 12px;
}
</style>
