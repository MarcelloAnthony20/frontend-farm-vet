<template>
  <v-row>
    <v-col cols="12">
      <div class="text-h6 mb-4">
        Lotes cadastrados para <strong>{{ item.nome }}</strong>
      </div>

      <v-progress-circular
        v-if="loadingLotes"
        color="primary"
        indeterminate
        class="my-4"
      ></v-progress-circular>

      <v-table v-else-if="lotes.length > 0">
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
              <v-btn icon="mdi-eye" variant="text" />
              <v-btn icon="mdi-pencil" variant="text" />
            </td>
          </tr>
        </tbody>
      </v-table>

      <p v-else class="mt-4 text-center text-body-1">
        Não há lotes cadastrados para este item.
      </p>
    </v-col>
  </v-row>
</template>

<script>
import apiLote from '@/services/apiLote';

export default {
  name: 'ItemLoteViewer',
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      loadingLotes: false,
      lotes: [],
      carregado: false
    };
  },
  watch: {
    item: {
      immediate: true,
      handler(novoItem) {
        if (novoItem?.id && !this.carregado) {
          this.carregarLotes();
        }
      }
    }
  },
  methods: {
    async carregarLotes() {
      this.loadingLotes = true;
      try {
        const response = await apiLote.getLotesByItemId(this.item.id);
        this.lotes = response.data;
        this.carregado = true; // impede recarregamento
      } catch (err) {
        console.error('Erro ao carregar lotes:', err);
      } finally {
        this.loadingLotes = false;
      }
    },
    formatarData(dataStr) {
      if (!dataStr) return '';
      const [ano, mes, dia] = dataStr.split('-');
      return `${dia}/${mes}/${ano}`;
    }
  }
};
</script>

<style scoped>
.text-h6 {
  font-weight: 600;
  font-size: 18px;
}
</style>
