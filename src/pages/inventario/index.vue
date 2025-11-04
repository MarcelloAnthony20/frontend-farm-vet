<template>
  <div class="inventory-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Inventário</h1>
        <p class="page-subtitle">Selecione uma das opções para mostrar os itens do inventário</p>
      </div>

      <!-- Conteúdo Principal -->
    <div class="content-card">
      <!-- Barra de filtros e ações -->
      <div class="filters-bar mb-4">
        <div class="d-flex align-center gap-3">

          <v-spacer />

          <!-- Campo de pesquisa -->
          <v-text-field
            v-model="query"
            @update:model-value="loadItems(query, 1, 1)"
            placeholder="Pesquisar"
            prepend-inner-icon="mdi-magnify"
            hide-details
            variant="lined"
            density="compact"
            class="search-field"
            style="max-width: 500px;"
          />

          <v-spacer />

          <!-- Botão Adicionar Item -->
          <v-btn
            color="success"
            prepend-icon="mdi-plus"
            class="add-btn"
            @click="this.$router.push('/inventario/adicionar')"
          >
            Adicionar Item
          </v-btn>
        </div>
      </div>

      <!-- Conteúdo Principal -->
      <div class="table-container">
        <!-- Loader -->
        <div v-if="loading" class="text-center pa-8">
          <v-progress-circular color="primary" indeterminate />
        </div>

        <!-- Tabela -->
        <v-table v-else-if="items.length !== 0" class="inventory-table">
          <thead>
            <tr class="table-header">
              <th class="text-left table-header-cell">Cod</th>
              <th class="text-left table-header-cell">Produto</th>
              <th class="text-left table-header-cell">CodCATMAT</th>
              <th class="text-left table-header-cell">Unidade</th>
              <th class="text-left table-header-cell">Grupo</th>
              <th class="text-center table-header-cell">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in pageItems" :key="item.id" class="table-row">
              <td class="table-cell">{{ item.id }}</td>
              <td class="table-cell">{{ item.nome }}</td>
              <td class="table-cell">{{ item.catmat || item.codigo_catmat }}</td>
              <td class="table-cell">{{ item.unidade }}</td>
              <td class="table-cell">{{ formatTipoItem(item.tipo_item) }}</td>
              <td class="table-cell text-center">
                <div class="action-buttons">
                  <v-menu>
                    <template v-slot:activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon
                        variant="text"
                        size="small"
                        class="gear-btn"
                      >
                        <img src="@/assets/icons/engrenagem.svg" alt="Ações" class="gear-icon" />
                      </v-btn>
                    </template>
                    <v-list density="compact" class="action-menu">
                      <v-list-item @click="visualizarItem(item)" class="menu-item-view">
                        <template v-slot:prepend>
                          <v-icon color="info">mdi-eye</v-icon>
                        </template>
                        <v-list-item-title>Visualizar</v-list-item-title>
                      </v-list-item>
                      <v-list-item @click="editarItem(item.id)" class="menu-item-edit">
                        <template v-slot:prepend>
                          <v-icon color="primary">mdi-pencil</v-icon>
                        </template>
                        <v-list-item-title>Editar</v-list-item-title>
                      </v-list-item>
                      <v-list-item @click="confirmarDesativacao(item)" class="menu-item-delete">
                        <template v-slot:prepend>
                          <v-icon color="warning">mdi-archive</v-icon>
                        </template>
                        <v-list-item-title>Desativar</v-list-item-title>
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>


        <!-- Mensagens de erro ou vazio -->
        <div v-else class="empty-state text-center pa-8">
          <div v-if="errorMessage">
            <v-icon size="64" color="error" class="mb-4">mdi-alert-circle-outline</v-icon>
            <p class="text-h6 mb-2">Erro ao carregar itens</p>
            <p class="text-body-2 text-grey-darken-1">Um erro ocorreu no sistema. Por favor, tente novamente mais tarde.</p>
          </div>
          <div v-else>
            <v-icon size="64" color="primary" class="mb-4">mdi-package-variant-closed</v-icon>
            <p class="text-h6 mb-2">Nenhum item encontrado</p>
            <p class="text-body-2 text-grey-darken-1 mb-4">
              {{ query ? 'Não há itens que correspondam à sua busca.' : 'Ainda não há itens cadastrados no sistema.' }}
            </p>
            <v-btn v-if="!query" color="success" prepend-icon="mdi-plus" @click="this.$router.push('/inventario/adicionar')">
              Cadastrar primeiro item
            </v-btn>
          </div>
        </div>

        <!-- Footer com paginação -->
        <div v-if="items.length !== 0" class="table-footer">
          <div class="d-flex align-center justify-space-between pa-4">
            <div class="d-flex align-center gap-2">
              <span class="text-body-2">Itens por página:</span>
              <v-select
                :model-value="10"
                :items="[10, 25, 50]"
                variant="outlined"
                density="compact"
                hide-details
                style="width: 70px;"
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
          </div>
        </div>
      </div>
    </div>

    <!-- Viewer com Stepper -->
    <ItemStepper
      :item="selectedItem"
      v-model="dialogStepper"
    />

    <!-- Modal de Confirmação de Desativação -->
    <v-dialog v-model="dialogConfirm" max-width="500px" persistent>
      <v-card class="deactivate-dialog">
        <v-card-title class="dialog-title">
          <div class="d-flex align-center justify-space-between">
            <span>Desativar Item</span>
            <v-btn icon variant="text" size="small" @click="cancelDelete" :disabled="loading">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </div>
        </v-card-title>
        
        <v-card-text class="dialog-content">
          <div class="confirmation-message">
            <v-icon size="48" color="warning" class="mb-4">mdi-alert-circle-outline</v-icon>
            <p class="text-h6 mb-2">Tem certeza que deseja desativar o Item selecionado?</p>
            <p class="text-body-2 text-grey-darken-1">Esta ação irá remover o item das listagens principais, mas poderá ser reativado posteriormente.</p>
          </div>
        </v-card-text>
        
        <v-card-actions class="dialog-actions pa-4">
          <v-btn
            variant="outlined"
            color="grey"
            @click="cancelDelete"
            :disabled="loading"
          >
            <v-icon left>mdi-close</v-icon>
            CANCELAR
          </v-btn>
          <v-spacer />
          <v-btn
            variant="flat"
            color="warning"
            @click="desativarItemConfirmado"
            :loading="loading"
            :disabled="loading"
          >
            <v-icon left>mdi-archive</v-icon>
            DESATIVAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

      <!-- Snackbar -->
      <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000">
        {{ snackbar.message }}
      </v-snackbar>
    </v-container>
  </div>
</template>

<script>
import ItemStepper from '@/components/dialogs/ItemStepper.vue';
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
      if (this.selectedItem.tipo_item === 'farmacologico') {
        this.selectedItem.tipo_item = 'Farmacológico';        
      } else if (this.selectedItem.tipo_item === 'material') {
        this.selectedItem.tipo_item = 'Material';
      } else if (this.selectedItem.tipo_item === 'medicamento_vet') {
        this.selectedItem.tipo_item = 'Medicamento veterinário';
      }
     
      
    },
    confirmarExclusao(item) {
      this.itemToDelete = item;
      this.dialogConfirm = true;
    },
    confirmarDesativacao(item) {
      this.itemToDelete = item;
      this.dialogConfirm = true;
    },
    cancelDelete() {
      this.dialogConfirm = false;
      this.itemToDelete = null;
    },
    async desativarItemConfirmado() {
      if (!this.itemToDelete) return;
      
      this.loading = true;
      try {
        // Chama a API para desativar o item
        const result = await apiItem.deleteItem(this.itemToDelete.id);

        if (result.status === 'success') {
          // Remove o item da lista local (já que ele não aparecerá mais na busca)
          this.items = this.items.filter(item => item.id !== this.itemToDelete.id);
          this.pageItems = this.pageItems.filter(item => item.id !== this.itemToDelete.id);

          // Se a página ficou vazia e não é a primeira página, volta uma página
          if (this.pageItems.length === 0 && this.page > 1) {
            this.page--;
            this.loadItems(this.query, this.page, 0);
          }

          this.snackbar.message = result.message || 'Item desativado com sucesso';
          this.snackbar.color = 'success';
          this.snackbar.show = true;
        } else {
          // Erro retornado pela API
          this.snackbar.message = result.message || 'Erro ao desativar item';
          this.snackbar.color = 'error';
          this.snackbar.show = true;
        }
      } catch (error) {
        console.error('Erro ao desativar item:', error);
        
        // Verifica se é um erro da API com mensagem específica
        let errorMessage = 'Erro ao desativar item';
        if (error.response && error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        }
        
        this.snackbar.message = errorMessage;
        this.snackbar.color = 'error';
        this.snackbar.show = true;
      } finally {
        this.loading = false;
        this.dialogConfirm = false;
        this.itemToDelete = null;
      }
    },
    pageChange(page) {
      this.loadItems(this.query, page, 0);
    },
    formatTipoItem(tipoItem) {
      switch(tipoItem) {
        case 'farmacologico':
          return 'Farmacológico';
        case 'material':
          return 'Material';
        case 'medicamento_vet':
          return 'Medicamento veterinário';
        default:
          return tipoItem || '';
      }
    }
  },
  mounted() {
    this.loadItems(this.query, this.page, 1);
  }
};
</script>

<style scoped>
.inventory-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.inventory-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(74, 144, 164, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(91, 163, 184, 0.05) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 40px ;
  margin-right: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: absolute;
  z-index: 5;
  width: 93%;

}


.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  margin-top: 60px;
  margin-left: 20px;

}

.filters-bar {
  background: white;
  padding-top: 100px;
  margin-bottom: 0px;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  margin: 30px;
  position: relative;
}

.filter-btn {
  text-transform: none;
  font-weight: 500;
  background-color: white;
  border: 1px solid #e0e0e0;
  color: #424242;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.filter-btn:hover {
  background-color: #f8f9fa;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}

.filter-icon {
  width: 20px;
  height: 20px;
  margin-right: 4px;
}

.search-field {
  background: #D9D9D9;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15); /* sombra sempre presente */
  transition: all 0.3s ease;
  position: relative;
  z-index: 5; /* fica acima da barra */
}

/* Quando focada, aumenta a sombra */
.search-field .v-field--focused {
  box-shadow: 0 6px 20px rgba(74, 144, 164, 0.25) !important;
  transform: translateY(-2px); /* leve efeito de "subida" */
}

.search-field .v-field:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.search-field .v-field--focused {
  box-shadow: 0 4px 16px rgba(74, 144, 164, 0.2);
}

.add-btn {
  text-transform: none;
  font-weight: 500;
  height: 40px;
  background-color: #4caf50;
  box-shadow: 0 3px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.2s ease;
}

.add-btn:hover {
  background-color: #45a049;
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
  transform: translateY(-2px);
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
}

.inventory-table {
  background: white;
}

.table-header {
  background-color: #f5f5f5;
}

.table-header-cell {
  font-weight: 600;
  font-size: 14px;
  color: #424242;
  padding: 16px 12px;
  border-bottom: 2px solid #000;
}

.table-row {
  border-bottom: 1px solid #e0e0e0;
}

.table-row:hover {
  background-color: #f8f9fa;
}

.table-cell {
  padding: 12px;
  font-size: 14px;
  color: #424242;
}

.gear-btn {
  width: 32px;
  height: 32px;
  background-color: #1887B4;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.gear-btn:hover {
  background-color: #156a8f;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(24, 135, 180, 0.3);
}

.gear-icon {
  width: 20px;
  height: 20px;
}

.action-menu {
  min-width: 150px;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.menu-item-view:hover {
  background-color: #e3f2fd;
}

.menu-item-edit:hover {
  background-color: #e8f5e9;
}

.menu-item-delete:hover {
  background-color: rgba(255, 152, 0, 0.08);
}

.table-footer {
  border-top: 1px solid #e0e0e0;
  background: linear-gradient(180deg, #fafbfc 0%, #f4f6f8 100%);
  min-height: 60px;
  position: relative;
}

/* Modal de Desativação */
.deactivate-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.dialog-title {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
  font-size: 20px;
  font-weight: 600;
}

.dialog-title .v-btn {
  color: white;
}

.dialog-content {
  padding: 32px 24px !important;
}

.confirmation-message {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.confirmation-message p {
  margin: 0;
}

.dialog-actions {
  border-top: 1px solid #e0e0e0;
  background-color: #fafafa;
}

.dialog-actions .v-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  padding: 8px 24px;
}

.dialog-actions .v-btn[color="grey"] {
  border: 2px solid #9e9e9e;
  color: #616161;
}

.dialog-actions .v-btn[color="grey"]:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.dialog-actions .v-btn[color="warning"] {
  background: linear-gradient(135deg, #ff9800 0%, #fb8c00 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="warning"]:hover {
  box-shadow: 0 6px 16px rgba(255, 152, 0, 0.4);
  transform: translateY(-2px);
}

.gap-2 {
  gap: 8px;
}

.gap-3 {
  gap: 12px;
}

/* Estilo específico para corresponder à imagem */
.v-table > .v-table__wrapper > table > thead > tr > th {
  background-color: #f5f5f5 !important;
  font-weight: 600 !important;
  color: #424242 !important;
}

.v-table > .v-table__wrapper > table > tbody > tr:hover {
  background-color: #f8f9fa !important;
}

.v-btn.action-btn .v-btn__content {
  color: white !important;
}

/* Garantir que o container do Vuetify não interfira no fundo */
.v-application {
  background-color: #f5f5f5 !important;
}

/* Ajustes específicos para o layout sobreposto */
.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

/* Estilo para botões na barra de filtros */
.v-btn.filter-btn {
  height: 40px !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
}

/* Campo de texto de pesquisa */
.v-text-field.search-field .v-field__input {
  padding: 8px 12px !important;
}

/* Paginação */
.v-pagination .v-btn {
  margin: 0 2px !important;
}

/* Efeitos adicionais de sobreposição */
.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background-color: #f8f9fa !important;
  transform: translateZ(0);
  box-shadow: inset 0 0 0 1px rgba(74, 144, 164, 0.1);
}

/* Animação suave para elementos carregando */
.text-center.pa-8 {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin: 20px 0;
}

/* Estilo da paginação com efeito de sobreposição */
.v-pagination .v-btn {
  transition: all 0.2s ease;
}

.v-pagination .v-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Estilos para o menu de ações */
.v-list {
  min-width: 140px;
}

.v-list-item {
  transition: all 0.2s ease;
}

.v-list-item:hover {
  background-color: #f8f9fa;
  transform: translateX(2px);
}

.v-list-item .v-list-item__prepend {
  margin-right: 8px;
}

.v-list-item[title="Visualizar"]:hover {
  background-color: rgba(33, 150, 243, 0.1);
}

.v-list-item[title="Editar"]:hover {
  background-color: rgba(76, 175, 80, 0.1);
}

.v-list-item[title="Desativar"]:hover {
  background-color: rgba(255, 152, 0, 0.1);
}

.empty-state {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin: 20px 0;
  padding: 48px 24px !important;
}

.empty-state .v-icon {
  opacity: 0.6;
}

.empty-state .text-h6 {
  color: #424242;
  font-weight: 600;
}

.empty-state .text-body-2 {
  max-width: 400px;
  margin: 0 auto;
}

/* Ajustes para mobile responsivo */
@media (max-width: 768px) {
  .filters-bar .d-flex {
    flex-direction: column !important;
    gap: 12px !important;
  }

  .search-field {
    max-width: 100% !important;
  }

  .add-btn {
    width: 100% !important;
  }

  .inventory-page {
    padding: 10px 0;
  }

  .page-header,
  .filters-bar,
  .table-container {
    margin-left: -8px;
    margin-right: -8px;
    border-radius: 0;
  }

  .dialog-actions .v-btn {
    min-width: 100px;
    font-size: 13px;
  }

  @media (min-width: 769px) {
    .page-header,
    .filters-bar,
    .table-container {
      margin-left: 0;
      margin-right: 0;
      border-radius: 8px;
    }
  }
}
</style>
