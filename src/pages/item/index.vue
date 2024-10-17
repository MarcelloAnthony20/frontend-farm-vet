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

    <!-- Tabela de Dados -->
    <v-data-table
      :headers="headers"
      :items="itens"
      :search="search"
      :items-per-page="10"
      class="elevation-1"
      :footer-props="{ 'items-per-page-options': [10, 25, 50] }"
      @update:page="onPagination" 
    >
      <!-- Template de Ações -->
      <template v-slot:item.actions="{ item }">
        <v-btn icon="mdi-eye" variant="text" @click="visualizarItem(item)"></v-btn>
        <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
      </template>
    </v-data-table>

    <!-- Componente de visualização do item -->
    <ItemViewer :item="selectedItem" v-model="dialog" />
  </div>
</template>

<script>
import ItemService from '@/services/apiService'; // Ajuste conforme necessário
import ItemViewer from '@/components/forms/ItemViewer.vue'; // Importe o componente

export default {
  components: {
    ItemViewer
  },
  data() {
    return {
      search: '',
      itens: [], // Armazena os itens retornados da API
      selectedItem: {},
      dialog: false, // Controle de exibição do popup
      headers: [
        { text: 'Cod', value: 'id' },           // Campo id
        { text: 'Produto', value: 'nome' },      // Campo nome
        { text: 'CodCATMAT', value: 'codigo_catmat' }, // Campo codigo_catmat
        { text: 'Unidade', value: 'unidade' },   // Campo unidade
        { text: 'Grupo', value: 'tipo_item' },   // Campo tipo_item
        { text: 'Ações', value: 'actions', sortable: false }  // Ações personalizadas
      ],
      page: 1,  // Página inicial para buscar da API
      itemsPerPage: 10,  // Número de itens por página no front-end
      apiPage: 1  // Página para controle da API (para a cada 6 páginas no front fazer nova requisição)
    };
  },
  methods: {
    irParaAdicionarItem() {
      this.$router.push('/item/adicionar'); // Redireciona para a página "Adicionar Item"
    },
    async loadItems() {
      try {
        const items = await ItemService.getItems(this.apiPage); // Assume que getItems() já está implementado e funciona com paginação de API
        if (Array.isArray(items)) {
          this.itens.push(...items); // Adiciona os novos itens ao array existente
        } else {
          console.error('Formato inesperado de resposta', items);
        }
      } catch (error) {
        alert('Erro ao buscar itens: ' + error.message);
      }
    },
    visualizarItem(item) {
      this.selectedItem = item; // Define o item a ser visualizado
      this.dialog = true; // Abre o popup
    },
    onPagination(page) {
      const maxItemsLoaded = this.page * this.itemsPerPage; // Verifica o total de itens mostrados até o momento
      if (maxItemsLoaded >= this.itens.length) {
        this.apiPage += 1; // Incrementa a página para a API
        this.loadItems();  // Carrega mais itens da API
      }
      this.page = page; // Atualiza a página do front-end
    }
  },
  created() {
    this.loadItems(); // Carrega os itens ao criar o componente
  },
};
</script>

<style scoped>
.text-white {
  color: #000;
}
</style>



  
  
  