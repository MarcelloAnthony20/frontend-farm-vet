<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row>

          <v-col cols="12" sm="8">
            <v-text-field v-model="query" @update:model-value="loadItems(query, 1, 1)" placeholder="Pesquisar"
              hide-details></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" align-self="center">
            <v-btn class="text-none" color="blue" text="Adicionar Item"
              @click="this.$router.push('/inventario/adicionar')" block></v-btn>
          </v-col>

          <v-col v-if="loading" class="mt-4 text-center text-body-1">
            <v-progress-circular color="primary" indeterminate></v-progress-circular>
          </v-col>
          <v-col v-else>
            <v-table v-if="items.length != 0">
              <thead>
                <tr>
                  <th class="text-center">
                    ID
                  </th>
                  <th class="text-center">
                    Produto
                  </th>
                  <th class="text-center">
                    CATMAT
                  </th>
                  <th class="text-center">
                    Unidade
                  </th>
                  <th class="text-center">
                    Grupo
                  </th>
                  <th class="text-center">
                    Quantidade total
                  </th>
                  <th class="text-center">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in pageItems" :key="item.id">
                  <td class="text-center">{{ item.id }}</td>
                  <td class="text-center">{{ item.nome }}</td>
                  <td class="text-center">{{ item.codigo_catmat }}</td>
                  <td class="text-center">{{ item.unidade }}</td>
                  <td class="text-center">{{ item.tipo_item }}</td>
                  <td class="text-center">{{ item.quantidade_total }}</td>
                  <td class="text-center">
                    <v-btn icon="mdi-eye" variant="text" @click="visualizarItem(item)"></v-btn>
                    <v-btn icon="mdi-pencil-box" variant="text" @click="editarItem(item.id)"></v-btn>
                    <v-btn icon="mdi-delete" variant="text" @click="deletarItem(item.id)"></v-btn>
                  </td>
                </tr>
              </tbody>
            </v-table>
            <p v-else-if="errorMessage" class="mt-4 text-center text-body-1">Um erro ocorreu no sistema, tente
              novamente mais tarde</p>
            <p v-else class="mt-4 text-center text-body-1">Não há itens cadastrados</p>
          </v-col>
          <v-col v-if="items.length != 0" cols="12">
            <v-pagination v-model="page" active-color="blue" :length="maxPage"
              @update:model-value="pageChange"></v-pagination>
          </v-col>
        </v-row>
      </v-container>
    </v-col>
  </v-row>

  <ItemViewer :item="selectedItem" v-model="dialog" />
</template>

<script>
import ItemViewer from '@/components/forms/ItemViewer.vue';
import apiItem from '@/services/apiItem';

export default {
  components: {
    ItemViewer
  },
  data() {
    return {
      errorMessage: false,
      dialog: false,
      items: [],
      selectedItem: {},
      pageItems: [],
      page: 1,
      apiPage: 0,
      maxPage: 0,
      loading: false,
      query: '',
    };
  },
  methods: {
    async loadItems(query, page, isSearch) {
      const apiPage = Math.ceil(page / 6);
      if (this.apiPage != apiPage || isSearch) {
        this.errorMessage = false;
        this.loading = true;
        const res = await apiItem.searchItemsByName(query, apiPage);

        if (res.error) {
          this.errorMessage = true;
        } else {
          this.apiPage = apiPage
          this.items = res.data;
          this.maxPage = Math.ceil(res.pagination.total_itens / 10);
        }
        this.loading = false;
      }
      this.page = page;

      const startIdx = ((page - 1) % 6) * 10;
      this.pageItems = this.items.slice(startIdx, startIdx + 10);
    },
    async deletarItem(itemId) {
      try {
      // Exclui o item
      await apiItem.deleteItem(itemId);

      // Atualiza a lista removendo o item deletado
      this.items = this.items.filter(item => item.id !== itemId);
      this.pageItems = this.pageItems.filter(item => item.id !== itemId);

      // Atualiza a paginação se necessário
      if (this.pageItems.length === 0 && this.page > 1) {
        this.page--;
        this.loadItems(this.query, this.page, 0);
      }
      } catch (error) {
        console.error('Error deleting item:', error); // Log the error for debugging
        this.errorMessage = 'Não foi possível deletar o item. Tente novamente mais tarde.'; // Provide user feedback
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

    pageChange(page) {
      this.loadItems(this.query, page, 0);
    },
  },
  mounted() {
    this.loadItems(this.query, this.page, 1);
  },
};
</script>


