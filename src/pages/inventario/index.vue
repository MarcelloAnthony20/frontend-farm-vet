<template>
  <v-container fluid class="pa-6">
    <!-- Cabeçalho -->
    <v-card class="mb-4" color="primary" dark>
      <v-card-title class="text-h4">
        Inventário
      </v-card-title>
      <v-card-subtitle>
        Selecione uma das opções para mostrar os itens do inventário
      </v-card-subtitle>
    </v-card>

    <!-- Barra de filtros e ações -->
    <v-row class="mb-4" align="center">
      <!-- Filtros -->
      <v-col cols="12" md="8">
        <v-row align="center">
          <v-col cols="auto">
            <v-btn
              variant="outlined"
              prepend-icon="mdi-filter"
              class="text-none"
            >
              Filtros
            </v-btn>
          </v-col>
          <v-col>
            <v-text-field
              v-model="query"
              @update:model-value="loadItems(query, 1, 1)"
              placeholder="Pesquisar"
              hide-details
              variant="outlined"
              density="compact"
            />
          </v-col>
        </v-row>
      </v-col>

      <!-- Botão adicionar -->
      <v-col cols="12" md="4" class="text-right">
        <v-btn
          class="text-none"
          color="success"
          prepend-icon="mdi-plus"
          @click="this.$router.push('/inventario/adicionar')"
        >
          Adicionar Item
        </v-btn>
      </v-col>

    </v-row>

    <!-- Conteúdo Principal -->
    <v-card>
      <!-- Loader -->
      <v-card-text v-if="loading" class="text-center">
        <v-progress-circular color="primary" indeterminate />
      </v-card-text>

      <!-- Tabela -->
      <v-card-text v-else-if="items.length !== 0" class="pa-0">
        <v-table>
          <thead>
            <tr>
              <th class="text-left">Cod</th>
              <th class="text-left">Produto</th>
              <th class="text-left">CodCATMAT</th>
              <th class="text-left">Unidade</th>
              <th class="text-left">Grupo</th>
              <th class="text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in pageItems" :key="item.id">
              <td>{{ item.id }}</td>
              <td>{{ item.nome }}</td>
              <td>{{ item.catmat || item.codigo_catmat }}</td>
              <td>{{ item.unidade }}</td>
              <td>{{ item.tipo_item }}</td>
              <td class="text-center">
                <v-btn
                  icon="mdi-percent"
                  variant="text"
                  color="primary"
                  size="small"
                  @click="visualizarItem(item)"
                >
                </v-btn>
                <v-tooltip text="Visualizar">
                  <template #activator="{ props }">
                    <v-btn icon="mdi-eye" variant="text" size="small" v-bind="props" @click="visualizarItem(item)" />
                  </template>
                </v-tooltip>
                <v-tooltip text="Editar">
                  <template #activator="{ props }">
                    <v-btn icon="mdi-pencil" variant="text" size="small" v-bind="props" @click="editarItem(item.id)" />
                  </template>
                </v-tooltip>
                <v-tooltip text="Excluir">
                  <template #activator="{ props }">
                    <v-btn
                      icon="mdi-delete"
                      variant="text"
                      color="error"
                      size="small"
                      v-bind="props"
                      @click="confirmarExclusao(item)"
                    />
                  </template>
                </v-tooltip>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>

      <!-- Mensagens de erro ou vazio -->
      <v-card-text v-else class="text-center">
        <p v-if="errorMessage" class="text-body-1">
          Um erro ocorreu no sistema, tente novamente mais tarde
        </p>
        <p v-else class="text-body-1">
          Não há itens cadastrados
        </p>
      </v-card-text>

      <!-- Footer com paginação -->
      <v-card-actions v-if="items.length !== 0" class="justify-space-between align-center">
        <div class="text-body-2">
          Itens por página: 
          <v-select
            :model-value="10"
            :items="[10, 25, 50]"
            variant="outlined"
            density="compact"
            hide-details
            style="width: 80px; display: inline-block;"
          />
        </div>
        
        <div class="text-body-2">
          {{ Math.min((page - 1) * 10 + 1, items.length) }} de {{ items.length }}
        </div>
        
        <v-pagination
          v-model="page"
          :length="maxPage"
          :total-visible="5"
          density="compact"
          @update:model-value="pageChange"
        />
      </v-card-actions>
    </v-card>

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
  </v-container>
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