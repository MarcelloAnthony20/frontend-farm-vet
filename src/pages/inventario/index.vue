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
      class="elevation-2"
      @update:page="onPagination" 
    >
      <!-- Template de Ações -->
      <template v-slot:item.actions="{ item }">
        <v-btn icon="mdi-eye" variant="text" @click="visualizarItem(item)"></v-btn>
        <v-btn icon="mdi-pencil-box" variant="text" @click="editarItem(item.id)"></v-btn>
      </template>

       <!-- Slot do rodapé personalizado -->
  <template v-slot:footer>
    <v-row>
      <v-col>
        <v-pagination
          :length="pageCount"
          v-model="page"
          :total-visible="7"
        ></v-pagination>
      </v-col>
    </v-row>
  </template>
    </v-data-table>

    

    <!-- Componente de visualização do item -->
    <ItemViewer :item="selectedItem" v-model="dialog" />
  </div>
</template>

<script>
import ItemService from '@/services/apiService';
import ItemViewer from '@/components/forms/ItemViewer.vue';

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
      { text: 'Cod', value: 'id' },          
      { text: 'Produto', value: 'nome' },     
      { text: 'CodCATMAT', value: 'codigo_catmat' },
      { text: 'Unidade', value: 'unidade' },  
      { text: 'Grupo', value: 'tipo_item' },
      { text: 'Ações', value: 'actions', sortable: false }
      ],
      page: 1,  
      itemsPerPage: 10,  
      apiPage: 1  
    };
  },
  methods: {
    irParaAdicionarItem() {
      this.$router.push('/inventario/adicionar'); 
    },
    async loadItems() {
      try {
        const items = await ItemService.getItems(this.apiPage);
        if (Array.isArray(items)) {
          this.itens.push(...items); 
          console.log(this.headers);
          console.log(this.itens);
        } else {
          console.error('Formato inesperado de resposta', items);
        }
      } catch (error) {
        alert('Erro ao buscar itens: ' + error.message);
      }
    },
    editarItem(itemId) {
      // Redireciona para a rota de edição do item, passando o ID
      this.$router.push(`/inventario/editar/${itemId}`);
    },
    visualizarItem(item) {
      this.selectedItem = item; 
      this.dialog = true; 
    },
    onPagination(page) {
  const maxItemsLoaded = this.itens.length; 

  
  if (maxItemsLoaded <= page * this.itemsPerPage) {
      this.apiPage += 1;
      this.loadItems()
        .then(() => {
          this.page = page; 
        })
        .catch(error => {
          console.error('Erro ao carregar novos itens:', error);
        });
    } else {
      this.page = page; 
    }
  }


  },
  created() {
    
    this.loadItems();
   
  },
};
</script>

<style scoped>
.text-white {
  color: #000;
}
</style>



  
  
 
