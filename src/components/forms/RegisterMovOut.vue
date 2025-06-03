<template>
  <v-form ref="form" validate-on="blur" @submit.prevent="submitForm">
    <div v-for="(item, index) in items" :key="index">
      <div v-if="index > 0" class="ma-12"></div>

      <v-autocomplete
        class="mb-2"
        v-model="item.type"
        :items="['Consumo FAMEZ', 'Empréstimo']"
        label="Tipo de saída"
        variant="outlined"
        :rules="requiredRule"
      ></v-autocomplete>

      <v-row class="mb-2">
        <v-col class="pb-0" cols="12" md="4">
          <v-text-field
            class=""
            v-model="item.outDate"
            label="Data de Saída"
            variant="outlined"
            type="date"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
        <v-col class="pb-0" cols="12" md="4">
          <v-autocomplete
            v-model="item.sector"
            :items="sectorNames"
            label="Setor"
            variant="outlined"
            :no-data-text="'Nenhum setor encontrado'"
            @update:search="item.sectorId = this.sectorList.find(s => s.name === item.sector).id"
            :rules="requiredRule"
          ></v-autocomplete>
        </v-col>
        <v-col class="pb-0" cols="12" md="4">
          <v-text-field
            v-model="item.requester"
            label="Pessoa Requerente"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
      </v-row>

      <v-row class="mb-2 mt-0">
        <v-col class="py-0" cols="12" md="6">
          <v-text-field
            v-model="item.animalName"
            label="Nome do Animal"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
        <v-col class="py-0" cols="12" md="6">
          <v-text-field
            class="mb-1"
            v-model="item.record"
            label="Ficha Clínica"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
      </v-row>

      <v-textarea
        class="mb-2"
        v-model="item.note"
        :rules="maxLengthRule"
        label="Observação"
        variant="outlined"
      ></v-textarea>

      <v-row class="mb-2 mt-0">
        <v-col class="pb-0" cols="12" md="4">
          <v-autocomplete
            class="mb-2"
            v-model="item.name"
            :items="itemNames"
            label="Nome do Item"
            variant="outlined"
            :no-data-text="'Nenhum item encontrado'"
            @update:search="updateBatch(item)"
            @input="handleInput"
            :rules="requiredRule"
          ></v-autocomplete>
        </v-col>
        <v-col class="pb-0" cols="12" md="4">
          <v-text-field
            class="mb-0"
            v-model="item.quantity"
            :rules="[...requiredRule, ...numberRule, outOfStockRule(item.quantity, item.quantityLimit)]"
            label="Quantidade"
            variant="outlined"
            @input="updateBatch(item)"
          ></v-text-field>
        </v-col>
        <v-col class="pb-0" cols="12" md="4">
          <v-text-field
            v-model="item.request"
            label="Requerimento"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-2 mt-0">
        <v-col class="py-0" cols="12" md="12">
          <v-textarea
            class="custom-batch"
            v-model="item.batch"
            label="Número do Lote"
            variant="outlined"
            rows="1"
            auto-grow
            readonly
          ></v-textarea>
        </v-col>
      </v-row>
    </div>

    <v-row justify="space-between">
      <v-col cols="12" md="3" sm="4">
        <CancelBtn url="/movimentacao" />
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <v-btn @click="addMov" color="green" block>
          <v-icon icon="mdi-plus-circle" start></v-icon>
          Adicionar
        </v-btn>
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <v-btn
          class="pa-2"
          color="blue"
          type="submit"
          :loading="loading"
          :disabled="loading"
          block
        >
          Salvar
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import apiItem from '@/services/apiItem';
import apiMovement from '@/services/apiMovement';
import apiLote from '@/services/apiLote';
import apiSector from '@/services/apiSector';
import CancelBtn from '../CancelBtn.vue';

export default {
  data() {
    return {
      loading: false, // ← local loading control
      animalName: '',
      itemList: [],
      itemNames: [],
      head: {},
      items: [],
      sectorList: [],
      sectorNames: [],

      maxLengthRule: [
        v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
      ],
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório',
      ]
    }
  },

  methods: {
    outOfStockRule(quantity, limit) {
      return () => {
        return quantity == limit || 'Não há a quantidade informada em estoque';
      };
    },

    addMov() {
      const firstItem = this.items[0] || {};
      const determinedHead = {
        animalName: firstItem.animalName || '',
        batch: '',
        name: '',
        note: '',
        outDate: firstItem.outDate || '',
        record: '',
        requester: firstItem.requester || '',
        sector: firstItem.sector || '',
        sectorId: firstItem.sectorId || '',
        type: firstItem.type || 'Consumo FAMEZ',
      }
      const newItem = {
        batch: '',
        itemId: 0,
        name: '',
        note: '',
        quantity: '',
        quantityLimit: '',
        request: firstItem.request || '',
        record: '',
        requester: firstItem.requester || '',
        sector: firstItem.sector || '',
        sectorId: firstItem.sectorId || '',
        type: firstItem.type || 'Consumo FAMEZ',
      };
      this.items.push(newItem);
      this.head = determinedHead;
    },

    async fetchBatch(id, quantity) {
      if (id !== 0) {
        const res = await apiLote.calcBatch(id, quantity);
        if (res.length > 0) {
          const totalAvailable = res.reduce((sum, batch) => sum + batch.quantidade_debitada, 0);
          return [totalAvailable, res.map(item => `${item.numero_lote} (${item.quantidade_debitada} ${item.quantidade_debitada === 1 ? 'unidade' : 'unidades'})`).join(', ')];
        }
      }
      return ['', ''];
    },

    fetchItems(query) {
      apiItem.getSearchItems(query).then(res => {
        this.itemList = res.map(item => ({
          id: item.id,
          name: item.nome
        }));
        this.itemNames = res.map(item => item.nome);
      });
    },

    fetchSectors() {
      apiSector.getSectors().then(res => {
        this.sectorList = res.map(sector => ({
          id: sector.codigo,
          name: sector.nome
        }));
        this.sectorNames = res.map(sector => sector.nome);
      });
    },

    async submitForm() {
      this.loading = true;
      if (!this.$refs.form.validate()) {
        this.loading = false;
        return;
      }

      const head = this.items[0] || {};

      const payload = {
        data: head.outDate,
        tipo_movimentacao: 'saida',
        subtipo_movimentacao: 'saida_item',
        observacao: head.note,
        nome_animal: head.animalName,
        setor: head.sectorId,
        requerimento: head.request,
        lote: this.items.map(i => ({
          quantidade: i.quantity,
          item_id: i.itemId
        })),
        ficha_clinica: head.record,
        requerente: head.requester,
      };

      try {
        const res = await apiMovement.addMovement(payload);
        if (res.status === 'success') {
          this.$root.$emit('show-snackbar', { message: 'Saídas registradas com sucesso!', color: 'green' });
          this.$router.go(); 
          return;
        } else {
          throw new Error(res.message || 'Erro ao registrar Saídas');
        }
      } catch (e) {
        this.$root.$emit('show-snackbar', { message: e.message, color: 'red' });
      } finally {
        this.loading = false;
      }
    },

    handleInput(event) {
      this.fetchItems(event.target.value);
    },

    async updateBatch(item) {
      if (item.name && item.quantity) {
        item.itemId = this.itemList.find(i => i.name === item.name).id;
        const [limit, batchNumber] = await this.fetchBatch(item.itemId, item.quantity);
        if (batchNumber) {
          item.batch = batchNumber;
        } else {
          item.batch = 'Não há lotes ativos do item';
        }
        item.quantityLimit = limit;
      }
    },
  },

  mounted() {
    this.addMov();
    this.fetchItems();
    this.fetchSectors();
  }
}
</script>