<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row>
          <!-- Campo de pesquisa -->
          <v-col cols="12" sm="8">
            <v-text-field
              v-model="query"
              @update:model-value="loadItems(query, 1, 1)"
              placeholder="Pesquisar"
              hide-details
            />
          </v-col>

          <!-- Botão adicionar -->
          <v-col cols="12" sm="4" align-self="center">
            <v-btn
              class="text-none"
              color="blue"
              text="Adicionar Item"
              @click="this.$router.push('/inventario/adicionar')"
              block
            >
              Adicionar Item
            </v-btn>
          </v-col>

          <!-- Loader -->
          <v-col v-if="loading" class="mt-4 text-center text-body-1">
            <v-progress-circular color="primary" indeterminate />
          </v-col>

          <!-- Tabela -->
          <v-col v-else>
            <v-table v-if="items.length !== 0">
              <thead>
                <tr>
                  <th class="text-center">ID</th>
                  <th class="text-center">Produto</th>
                  <th class="text-center">CATMAT</th>
                  <th class="text-center">Unidade</th>
                  <th class="text-center">Grupo</th>
                  <th class="text-center">Quantidade total</th>
                  <th class="text-center">Ações</th>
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
                    <v-tooltip text="Visualizar">
                      <template #activator="{ props }">
                        <v-btn icon="mdi-eye" variant="text" v-bind="props" @click="visualizarItem(item)" />
                      </template>
                    </v-tooltip>
                    <v-tooltip text="Editar">
                      <template #activator="{ props }">
                        <v-btn icon="mdi-pencil-box" variant="text" v-bind="props" @click="editarItem(item.id)" />
                      </template>
                    </v-tooltip>
                    <v-tooltip text="Excluir">
                      <template #activator="{ props }">
                        <v-btn
                          icon="mdi-delete"
                          variant="text"
                          color="error"
                          v-bind="props"
                          @click="confirmarExclusao(item)"
                        />
                      </template>
                    </v-tooltip>
                  </td>
                </tr>
              </tbody>
            </v-table>

            <p v-else-if="errorMessage" class="mt-4 text-center text-body-1">
              Um erro ocorreu no sistema, tente novamente mais tarde
            </p>
            <p v-else class="mt-4 text-center text-body-1">
              Não há itens cadastrados
            </p>
          </v-col>

          <!-- Paginação -->
          <v-col v-if="items.length !== 0" cols="12">
            <v-pagination
              v-model="page"
              active-color="blue"
              :length="maxPage"
              @update:model-value="pageChange"
            />
          </v-col>
        </v-row>
      </v-container>
    </v-col>

    <!-- Viewer com Stepper -->
    <ItemStepper
      :item="selectedItem"
      v-model="dialogStepper"
    />

    <!-- Dialog de confirmação -->
    <v-dialog v-model="dialogConfirm" max-width="400">
      <v-card>
        <v-card-title class="text-h6">Confirmação</v-card-title>
        <v-card-text>Tem certeza que deseja excluir o item <strong>{{ itemToDelete?.nome }}</strong>?</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="grey" @click="dialogConfirm = false">Cancelar</v-btn>
          <v-btn color="error" @click="deletarItemConfirmado">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000">
      {{ snackbar.message }}
    </v-snackbar>
  </v-row>
</template>

<script>
import ItemStepper from '@/components/forms/ItemStepper.vue';
import apiItem from '@/services/apiItem';

export default {
  components: {
    ItemStepper
  },
  data() {
    return {
      errorMessage: false,
      dialogStepper: false,
      dialogConfirm: false,
      itemToDelete: null,
      items: [],
      selectedItem: {},
      pageItems: [],
      page: 1,
      apiPage: 0,
      maxPage: 0,
      loading: false,
      query: '',
      snackbar: {
        show: false,
        message: '',
        color: 'success'
      }
    };
  },
  methods: {
    async loadItems(query, page, isSearch) {
      const apiPage = Math.ceil(page / 6);
      if (this.apiPage !== apiPage || isSearch) {
        this.errorMessage = false;
        this.loading = true;
        const res = await apiItem.searchItemsByName(query, apiPage);

        if (res.error) {
          this.errorMessage = true;
        } else {
          this.apiPage = apiPage;
          this.items = res.data;
          this.maxPage = Math.ceil(res.pagination.total_itens / 10);
        }
        this.loading = false;
      }
      this.page = page;

      const startIdx = ((page - 1) % 6) * 10;
      this.pageItems = this.items.slice(startIdx, startIdx + 10);
    },
    editarItem(itemId) {
      this.$router.push(`/inventario/editar/${itemId}`);
    },
    visualizarItem(item) {
      this.selectedItem = item;
      this.dialogStepper = true;
    },
    confirmarExclusao(item) {
      this.itemToDelete = item;
      this.dialogConfirm = true;
    },
    async deletarItemConfirmado() {
      try {
        await apiItem.deleteItem(this.itemToDelete.id);

        this.items = this.items.filter(item => item.id !== this.itemToDelete.id);
        this.pageItems = this.pageItems.filter(item => item.id !== this.itemToDelete.id);

        if (this.pageItems.length === 0 && this.page > 1) {
          this.page--;
          this.loadItems(this.query, this.page, 0);
        }

        this.snackbar.message = 'Item excluído com sucesso';
        this.snackbar.color = 'success';
        this.snackbar.show = true;
      } catch (error) {
        console.error('Erro ao deletar item:', error);
        this.snackbar.message = 'Erro ao excluir item';
        this.snackbar.color = 'error';
        this.snackbar.show = true;
      } finally {
        this.dialogConfirm = false;
        this.itemToDelete = null;
      }
    },
    pageChange(page) {
      this.loadItems(this.query, page, 0);
    }
  },
  mounted() {
    this.loadItems(this.query, this.page, 1);
  }
};
</script>