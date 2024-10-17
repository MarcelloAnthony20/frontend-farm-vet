<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <div v-for="(item, index) in items" :key="index">
      <v-autocomplete class="mb-2" v-model="item.name" :items="itemNames" label="Nome do Item" variant="outlined"
        :no-data-text="'Nenhum item encontrado'"
        @update:search="item.itemId = this.itemList.find(i => i.name === item.name).id"
        :rules="requiredRule"></v-autocomplete>
      <v-row class="mb-2">
        <v-col class="pb-0" cols="12" md="6">
          <v-text-field class="" v-model="item.outDate" label="Data de Saída" variant="outlined" type="date"
            :rules="requiredRule"></v-text-field>
        </v-col>
        <v-col class="pb-0" cols="12" md="6">
          <v-text-field class="mb-0" v-model="item.quantity" :rules="[...requiredRule, ...numberRule]"
            label="Quantidade" variant="outlined"></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-2 mt-0">
        <v-col class="py-0" cols="12" md="6">
          <v-text-field class="" v-model="item.batch" label="Número do Lote" variant="outlined" disabled></v-text-field>
        </v-col>
        <v-col class="py-0" cols="12" md="6">
          <v-text-field class="" v-model="item.animalName" label="Nome do Animal" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-2 mt-0">
        <v-col class="py-0" cols="12" md="6">
          <v-autocomplete v-model="item.sector" :items="sectorNames" label="Setor" variant="outlined"
            :no-data-text="'Nenhum setor encontrado'"
            @update:search="item.sectorId = this.sectorList.find(s => s.name === item.sector).id"
            :rules="requiredRule"></v-autocomplete>
        </v-col>
        <v-col class="py-0" cols="12" md="6">
          <v-text-field v-model="item.request" label="Requerimento" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
      </v-row>
      <v-row class="mb-1 mt-0">
        <v-col class="py-0" cols="12" md="6">
          <v-text-field class="mb-1" v-model="item.record" label="Ficha Clínica" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
        <v-col class="py-0" cols="12" md="6">
          <v-text-field class="mb-1" v-model="item.requester" label="Pessoa Requerente" variant="outlined"
            :rules="requiredRule"></v-text-field>
        </v-col>
      </v-row>
      <v-textarea class="mb-2" v-model="item.note" :rules="maxLengthRule" label="Observação"
        variant="outlined"></v-textarea>
    </div>

    <v-row justify="space-between">
      <v-col cols="12" md="3" sm="4">
        <v-btn @click="" color="grey" block>
          Cancelar
        </v-btn>
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <v-btn @click="addItem" color="green" block>
          <v-icon icon="mdi-plus-circle" start></v-icon>
          Adicionar
        </v-btn></v-col>
      <v-col cols="12" md="3" sm="4">
        <v-btn class="pa-2" @click="" color="blue" block>
          Salvar
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import apiItem from '@/services/apiItem';
import apiSector from '@/services/apiSector';

export default {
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
        request: firstItem.request || '',
        record: '',
        requester: firstItem.requester || '',
        sector: firstItem.sector || '',
        sectorId: firstItem.sectorId || ''
      };
      this.items.push(newItem);
    },
    fetchItems() {
      apiItem.getItems().then(res => {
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
    submitForm() {
      console.log("Submit done.");
    },
  },
  mounted() {
    this.addItem();
    this.fetchItems();
    this.fetchSectors();
  }
}
</script>
