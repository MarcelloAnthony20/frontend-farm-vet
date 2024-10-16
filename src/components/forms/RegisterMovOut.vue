<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-autocomplete v-model="item" :items="itemList" label="Nome do Item" variant="outlined" :loading="loading" :no-data-text="'Nenhum item encontrado'"></v-autocomplete>
    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="outDate" label="Data de Saída" variant="outlined" type="date"
          hide-details></v-text-field>
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="quantity" label="Quantidade" variant="outlined" type="date"
          hide-details></v-text-field>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="batch" label="Número do Lote" variant="outlined" disabled
          hide-details></v-text-field>
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="animalName" label="Nome do Animal" variant="outlined"
          hide-details></v-text-field>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="sector" label="Setor" variant="outlined" hide-details></v-text-field>
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="request" label="Requerimento" variant="outlined"
          hide-details></v-text-field>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="record" label="Ficha Clínica" variant="outlined"></v-text-field>
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field class="mb-2" v-model="requester" label="Pessoa Requerente" variant="outlined"></v-text-field>
      </v-col>
    </v-row>

  </v-form>
</template>

<script>
import apiItem from '@/services/apiItem';

export default {
  data() {
    return {
      animalName: '',
      batch: 0,
      item: '',
      itemId: 0,
      itemList: [],
      loading: false,
      outDate: '',
      quantity: '',
      record: '',
      request: '',
      requester: '',
      sector: ''
    }
  },
  methods: {
    fetchItems() {
      apiItem.getItems().then(res => {
        this.itemList = res.map(item => { item.nome, item.id });
      });
    },
    submitForm() {
      console.log("Submit done.");
    },
  },
  mounted() {
    this.fetchItems();
  }
}
</script>
