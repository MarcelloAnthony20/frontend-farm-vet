<template>
  <v-form ref="form" validate-on="submit lazy" @submit.prevent="submitForm">
    <div v-for="(item, index) in items" :key="index">
      <div v-if="index > 0" class="ma-12"></div>
      <v-autocomplete class="mb-2" v-model="item.name" :items="itemNames" label="Nome do Item" variant="outlined"
        :no-data-text="'Nenhum item encontrado'" @update:search="updateBatch(item)" @input="handleInput"
        :rules="requiredRule"></v-autocomplete>
      <v-autocomplete class="mb-2" v-model="item.type" :items="['Consumo FAMEZ', 'Empréstimo']" label="Tipo de saída"
        variant="outlined" :rules="requiredRule"></v-autocomplete>
      <v-row class="mb-2">
        <v-col class="pb-0" cols="12" md="6">
          <v-text-field class="" v-model="item.outDate" label="Data de Saída" variant="outlined" type="date"
            :rules="requiredRule"></v-text-field>
        </v-col>
        <v-col class="pb-0" cols="12" md="6">
          <v-text-field class="mb-0" v-model="item.quantity"
            :rules="[...requiredRule, ...numberRule, outOfStockRule(item.quantity, item.quantityLimit)]"
            label="Quantidade" variant="outlined" @input="updateBatch(item)"></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-2 mt-0">
        <v-col class="py-0" cols="12" md="6">
          <v-textarea class="custom-batch" v-model="item.batch" label="Número do Lote" variant="outlined" rows="1"
            auto-grow readonly></v-textarea>
        </v-col>
        <v-col class="py-0" cols="12" md="6">
          <v-text-field v-model="item.animalName" label="Nome do Animal" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-0 mt-0">
        <v-col class="mb-2 py-0" cols="12" md="6">
          <v-autocomplete v-model="item.sector" :items="sectorNames" label="Setor" variant="outlined"
            :no-data-text="'Nenhum setor encontrado'"
            @update:search="item.sectorId = this.sectorList.find(s => s.name === item.sector).id"
            :rules="requiredRule"></v-autocomplete>
        </v-col>
        <v-col class="mb-2 py-0" cols="12" md="6">
          <v-text-field v-model="item.request" label="Requerimento" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-0 mt-0">
        <v-col class="mb-1 py-0" cols="12" md="6">
          <v-text-field class="mb-1" v-model="item.record" label="Ficha Clínica" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
        <v-col class="mb-1 py-0" cols="12" md="6">
          <v-text-field class="mb-1" v-model="item.requester" label="Pessoa Requerente" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
      </v-row>
      <v-textarea class="mb-2" v-model="item.note" :rules="maxLengthRule" label="Observação"
        variant="outlined"></v-textarea>
    </div>

    <v-row justify="space-between">
      <v-col cols="12" md="3" sm="4">
        <CancelBtn url="/movimentacao" />
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <v-btn @click="addItem" color="green" block>
          <v-icon icon="mdi-plus-circle" start></v-icon>
          Adicionar
        </v-btn></v-col>
      <v-col cols="12" md="3" sm="4">
        <v-btn class="pa-2" color="blue" type="submit" :loading="loading" block>
          Salvar
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import apiItem from '@/services/apiItem';
import apiLote from '@/services/apiLote';
import apiSector from '@/services/apiSector';
import CancelBtn from '../CancelBtn.vue';

export default {
  props: {
    loading: false
  },
  data() {
    return {
      animalName: '',
      itemList: [],
      itemNames: [],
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
        console.log(quantity);
        console.log(limit);
        return quantity == limit || 'Não há a quantidade informada em estoque';
      };
    },

    addItem() {
      const firstItem = this.items[0] || {};
      const newItem = {
        animalName: firstItem.animalName || '',
        batch: '',
        itemId: 0,
        name: '',
        note: '',
        outDate: firstItem.outDate || '',
        quantity: '',
        quantityLimit: '',
        request: firstItem.request || '',
        record: '',
        requester: firstItem.requester || '',
        sector: firstItem.sector || '',
        sectorId: firstItem.sectorId || '',
        type: firstItem.type || 'Consumo FAMEZ'
      };
      this.items.push(newItem);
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
      const { valid } = await this.$refs.form.validate();
      if (valid) {
        for (let i = 0; i < this.items.length; i++) {
          const movement = this.items[i];
          const baseData = {
            data: movement.outDate,
            ficha_clinica: movement.record,
            item_id: movement.itemId,
            nome_animal: movement.animalName,
            pessoa_requerente: movement.requester,
            quantidade: movement.quantity,
            requerimento: movement.request,
            setor_id: movement.sectorId,
            tipo_movimentacao: 'saida',
            tipo_saida: movement.type
          };
          if (movement.note) baseData.observacao = movement.note;
          switch (movement.type) {
            case 'Consumo FAMEZ':
              baseData.tipo_saida = 'consumo famez';
              break;
            case 'Empréstimo':
              baseData.tipo_saida = 'emprestimo';
              break;
          }
          this.$emit('submitForm', Object.entries(baseData)
            .reduce((acc, [key, value]) => {
              if (value) acc[key] = value;
              return acc;
            }, {}));
        }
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
          item.batch = 'Não há lotes ativos do item'
        }
        item.quantityLimit = limit;
      }
    },
  },
  mounted() {
    this.addItem();
    this.fetchItems();
    this.fetchSectors();
  }
}
</script>
