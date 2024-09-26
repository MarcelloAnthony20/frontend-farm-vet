<template>
    <div class="ma-4">
      <v-container>
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" align-self="center">
            <v-text-field v-model="search" label="Pesquisar" hide-details></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="3" align-self="center">
            <v-btn class="text-none" color="#0083B0" variant="flat" @click="irParaAdicionarItem">Adicionar Item</v-btn>
          </v-col>
        </v-row>
      </v-container>
      
      <v-data-table
        :headers="headers"
        :items="itens"
        :search="search"
        :items-per-page="10"
        class="elevation-1"
        :footer-props="{ 'items-per-page-options': [10, 25, 50] }"
      >
        <template v-slot:header="{ props }">
          <tr style="background-color: #0083B0;">
            <th  class="text-center">
              {{ header.text }}
            </th>
          </tr>
        </template>
        <template v-slot:item="{ item }">
          <tr class="text-center">
            <td>{{ item.id }}</td>
            <td>{{ item.nome }}</td>
            <td>{{ item.codigo_catmat }}</td>
            <td>{{ item.unidade }}</td>
            <td>{{ item.tipo_item }}</td>
            <td>
              <div class="d-flex justify-center">
                <v-btn icon="mdi-eye" variant="text"></v-btn>
                <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
              </div>
            </td>
          </tr>
        </template>
      </v-data-table>
    </div>
  </template>
  
  <script>
  import ItemService from '@/services/apiService'; // Ajuste conforme necessário
  
  export default {
    data() {
      return {
        search: '',
        itens: [], // Armazena os itens retornados da API
        headers: [
          { text: 'Cod', value: 'id' },
          { text: 'Produto', value: 'nome' },
          { text: 'CodCATMAT', value: 'codigo_catmat' },
          { text: 'Unidade', value: 'unidade' },
          { text: 'Grupo', value: 'tipo_item' },
          { text: 'Ações', value: 'actions', sortable: false }
        ],
      };
    },
    methods: {
      irParaAdicionarItem() {
        this.$router.push('/item/adicionar'); // Redireciona para a página "Adicionar Item"
      },
      async loadItems() {
        try {
          this.itens = await ItemService.getItems(); // Assume que este método já está implementado
        } catch (error) {
          alert('Erro ao buscar itens: ' + error.message);
        }
      },
    },
    created() {
      this.loadItems(); // Carrega os itens ao criar o componente
    },
  };
  </script>
  
  <style scoped>
  .text-white {
    color: #000; /* Estilo para texto branco */
  }
  </style>
  
  
  