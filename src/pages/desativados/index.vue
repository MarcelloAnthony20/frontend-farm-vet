<template>
  <div class="deactivated-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Desativados</h1>
        <p class="page-subtitle">Selecione uma das opções para mostrar os desativados</p>
      </div>
    
      <!-- Conteúdo Principal -->
      <div class="content-card">
        <!-- Barra de filtros e ações -->
        <div class="filters-bar mb-4">
          <div class="d-flex align-center gap-3">
            <!-- Dropdown de seleção de tipo -->
            <v-select
              v-model="selectedType"
              :items="types"
              item-title="label"
              item-value="value"
              variant="outlined"
              density="compact"
              class="type-select"
              style="max-width: 200px;"
              @update:model-value="onTypeChange"
            />

            <v-spacer />
            
            <!-- Campo de pesquisa -->
            <v-text-field
              id="search-input"
              v-model="search"
              @update:model-value="() => loadData(search, 1)"
              placeholder="Pesquisar"
              prepend-inner-icon="mdi-magnify"
              hide-details
              variant="lined"
              density="compact"
              class="search-field"
              style="max-width: 500px;"
            />
            
            <v-spacer />
          </div>
        </div>

        <!-- Conteúdo Principal -->
        <div class="table-container">
          <!-- Loader -->
          <div v-if="loading" class="text-center pa-8">
            <v-progress-circular color="primary" indeterminate />
          </div>

          <!-- Tabela -->
          <v-table v-else-if="items.length !== 0" class="deactivated-table">
            <thead>
              <tr class="table-header">
                <th v-for="column in currentColumns" :key="column.key" :class="column.align" class="table-header-cell">
                  {{ column.label }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in pageItems" :key="item.id" class="table-row">
                <td v-for="column in currentColumns" :key="column.key" :class="column.cellClass" class="table-cell">
                  <template v-if="column.key === 'actions'">
                    <v-btn
                      icon
                      variant="text"
                      size="small"
                      class="reactivate-btn"
                      @click="onReactivate(item.id)"
                    >
                      <img src="@/assets/icons/reativar.svg" alt="Reativar" class="reactivate-icon" />
                    </v-btn>
                  </template>
                  <template v-else>
                    {{ formatValue(item, column.key, column.format) }}
                  </template>
                </td>
              </tr>
            </tbody>
          </v-table>
    

          <!-- Mensagens de erro ou vazio -->
          <div v-else class="empty-state text-center pa-8">
            <div v-if="errorMessage">
              <v-icon size="64" color="error" class="mb-4">mdi-alert-circle-outline</v-icon>
              <p class="text-h6 mb-2">Erro ao carregar {{ selectedTypeLabel }}</p>
              <p class="text-body-2 text-grey-darken-1">Um erro ocorreu no sistema. Por favor, tente novamente mais tarde.</p>
            </div>
            <div v-else>
              <v-icon size="64" color="primary" class="mb-4">mdi-archive-outline</v-icon>
              <p class="text-h6 mb-2">Nenhum{{ selectedType === 'inventario' ? ' item' : (selectedType === 'setores' ? ' setor' : ' fornecedor') }} encontrado</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                {{ search ? `Não há ${selectedTypeLabel} desativados que correspondam à sua busca.` : `Ainda não há ${selectedTypeLabel} desativados no sistema.` }}
              </p>
            </div>
          </div>

          <!-- Footer com paginação -->
          <div v-if="items.length !== 0" class="table-footer">
            <div class="d-flex align-center justify-space-between pa-4">
              <div class="d-flex align-center gap-2">
                <span class="text-body-2">Itens por página:</span>
                <v-select
                  v-model="itemsPerPage"
                  :items="[10, 25, 50]"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="width: 70px;"
                  @update:model-value="onItemsPerPageChange"
                />
              </div>
              
              <div class="text-body-2">
                {{ Math.min((page - 1) * itemsPerPage + 1, totalItems) }} - {{ Math.min(page * itemsPerPage, totalItems) }} de {{ totalItems }}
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
    </v-container>
  </div>

  <!-- Modal de Confirmação de Reativação -->
  <v-dialog v-model="showReactivateDialog" max-width="500px" persistent>
    <v-card class="reactivate-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <span>Reativar {{ selectedTypeLabel }}</span>
          <v-btn icon variant="text" size="small" @click="closeReactivateDialog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>
      
      <v-card-text class="dialog-content">
        <div class="confirmation-message">
          <v-icon size="48" color="warning" class="mb-4">mdi-alert-circle-outline</v-icon>
          <p class="text-h6 mb-2">Tem certeza que deseja reativar {{ getItemTypeLabel() }} selecionado{{ selectedType === 'setores' ? '' : '' }}?</p>
          <p class="text-body-2 text-grey-darken-1">Esta ação irá tornar o item visível novamente nas listagens principais.</p>
        </div>
      </v-card-text>
      
      <v-card-actions class="dialog-actions pa-4">
        <v-btn
          variant="outlined"
          color="grey"
          @click="closeReactivateDialog"
          :disabled="reactivating"
        >
          <v-icon left>mdi-close</v-icon>
          CANCELAR
        </v-btn>
        <v-spacer />
        <v-btn
          variant="flat"
          color="primary"
          @click="confirmReactivate"
          :loading="reactivating"
          :disabled="reactivating"
        >
          <img src="@/assets/icons/reativar.svg" alt="Reativar" class="btn-icon" />
          REATIVAR
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-snackbar v-model="snackbarSuccess" timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import apiSupplier from '@/services/apiSupplier'
import apiSector from '@/services/apiSector'
import apiItem from '@/services/apiItem'

export default {
  data() {
    return {
      selectedType: 'inventario',
      types: [
        { label: 'Inventário', value: 'inventario' },
        { label: 'Fornecedores', value: 'fornecedores' },
        { label: 'Setores', value: 'setores' }
      ],
      loading: false,
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: '',
      errorMessage: false,
      items: [],
      pageItems: [],
      page: 1,
      maxPage: 0,
      itemsPerPage: 10,
      totalItems: 0,
      search: '',
      showReactivateDialog: false,
      itemToReactivate: null,
      reactivating: false,
      columns: {
        fornecedores: [
          { key: 'fornecedor_id', label: 'ID', align: 'text-left', cellClass: 'table-cell' },
          { key: 'nome', label: 'Nome', align: 'text-left', cellClass: 'table-cell' },
          { key: 'telefone', label: 'Telefone', align: 'text-left', cellClass: 'table-cell', format: 'phone' },
          { key: 'cnpj', label: 'CNPJ', align: 'text-left', cellClass: 'table-cell', format: 'cnpj' },
          { key: 'email', label: 'Email', align: 'text-left', cellClass: 'table-cell' },
          { key: 'actions', label: 'Ações', align: 'text-center', cellClass: 'table-cell text-center' }
        ],
        inventario: [
          { key: 'id', label: 'Cod', align: 'text-left', cellClass: 'table-cell' },
          { key: 'nome', label: 'Produto', align: 'text-left', cellClass: 'table-cell' },
          { key: 'catmat', label: 'CodCATMAT', align: 'text-left', cellClass: 'table-cell' },
          { key: 'unidade', label: 'Unidade', align: 'text-left', cellClass: 'table-cell' },
          { key: 'tipo_item', label: 'Grupo', align: 'text-left', cellClass: 'table-cell' },
          { key: 'actions', label: 'Ações', align: 'text-center', cellClass: 'table-cell text-center' }
        ],
        setores: [
          { key: 'codigo', label: 'Código', align: 'text-left', cellClass: 'table-cell' },
          { key: 'nome', label: 'Nome', align: 'text-left', cellClass: 'table-cell' },
          { key: 'actions', label: 'Ações', align: 'text-center', cellClass: 'table-cell text-center' }
        ]
      }
    }
  },

  computed: {
    currentColumns() {
      return this.columns[this.selectedType] || []
    },
    selectedTypeLabel() {
      const type = this.types.find(t => t.value === this.selectedType)
      return type ? type.label.toLowerCase() : 'itens'
    }
  },

  methods: {
    onTypeChange() {
      this.search = ''
      this.page = 1
      this.items = []
      this.pageItems = []
      this.loadData('', 1)
    },

    async loadData(query, page = 1) {
      this.errorMessage = false
      this.loading = true
      
      try {
        let response
        
        console.log('Tipo selecionado:', this.selectedType)
        console.log('Query:', query, 'Page:', page, 'Limit:', this.itemsPerPage)
        
        if (this.selectedType === 'fornecedores') {
          response = await apiSupplier.searchDesativados(query, page, this.itemsPerPage)
        } else if (this.selectedType === 'setores') {
          response = await apiSector.searchDesativados({ query, page, limit: this.itemsPerPage })
        } else if (this.selectedType === 'inventario') {
          response = await apiItem.searchDesativados(query, page, this.itemsPerPage)
        } else {
          // Fallback para tipos não implementados
          response = { data: [], pagination: { total_fornecedor: 0, total_pages: 0, current_page: 1 } }
        }

        console.log('Resposta recebida:', response)

        if (!response || !Array.isArray(response.data)) {
          console.error('Resposta inválida:', response)
          throw new Error('Resposta inválida')
        }

        const { data, pagination } = response

        this.items = data.map(item => ({
          ...item,
          id: item.fornecedor_id || item.id || item.codigo
        }))
        this.pageItems = this.items
        
        // Suporta diferentes nomes de campos de paginação
        this.totalItems = pagination?.total_fornecedor ?? pagination?.total_setores ?? pagination?.total_itens ?? data.length
        this.maxPage = pagination?.total_pages ?? (data.length ? 1 : 0)
        this.page = pagination?.current_page ?? 1
      } catch (error) {
        console.error('Erro ao carregar desativados', error)
        console.error('Detalhes do erro:', error.response?.data)
        console.error('Status:', error.response?.status)
        console.error('Message:', error.message)
        this.errorMessage = true
        this.items = []
        this.pageItems = []
        this.totalItems = 0
        this.maxPage = 0
        this.page = 1
      } finally {
        this.loading = false
      }
    },

    pageChange(page) {
      this.loadData(this.search, page)
    },

    onItemsPerPageChange() {
      this.page = 1
      this.loadData(this.search, 1)
    },

    onReactivate(id) {
      this.itemToReactivate = id
      this.showReactivateDialog = true
    },

    closeReactivateDialog() {
      this.showReactivateDialog = false
      this.itemToReactivate = null
    },

    async confirmReactivate() {
      if (!this.itemToReactivate) return
      
      this.reactivating = true
      try {
        let res
        
        if (this.selectedType === 'fornecedores') {
          res = await apiSupplier.reactivateSupplier(this.itemToReactivate)
        } else if (this.selectedType === 'setores') {
          res = await apiSector.reactivateSector(this.itemToReactivate)
        } else if (this.selectedType === 'inventario') {
          res = await apiItem.reactivateItem(this.itemToReactivate)
        }
        
        if (res && (res.success || res.status === 'success')) {
          this.snackMessage = `${this.getItemTypeLabel()} reativado${this.selectedType === 'setores' ? '' : ''} com sucesso!`
          this.snackbarSuccess = true
          this.closeReactivateDialog()
          await this.loadData(this.search, this.page)
        } else {
          this.snackMessage = res?.message || 'Erro ao reativar item.'
          this.snackbarError = true
        }
      } catch (error) {
        console.error('Falha ao reativar', error)
        this.snackMessage = 'Erro inesperado ao reativar item.'
        this.snackbarError = true
      } finally {
        this.reactivating = false
      }
    },

    getItemTypeLabel() {
      const labels = {
        fornecedores: 'Fornecedor',
        setores: 'Setor',
        inventario: 'Item '
      }
      return labels[this.selectedType] || 'o item'
    },

    formatValue(item, key, format) {
      const value = item[key]
      if (!value) return ''
      
      if (format === 'phone') {
        return this.formatPhone(value)
      } else if (format === 'cnpj') {
        return this.formatCNPJ(value)
      } else if (key === 'tipo_item') {
        return this.formatTipoItem(value)
      }
      
      return value
    },

    formatTipoItem(tipo_item) {
      const tipos = {
        'farmacologico': 'Farmacológico',
        'medicamento_vet': 'Medicamento veterinário',
        'material': 'Material'
      }
      return tipos[tipo_item] || tipo_item
    },

    formatPhone(phone) {
      if (!phone) return ''
      const cleaned = phone.replace(/\D/g, '')
      return cleaned.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3')
    },

    formatCNPJ(cnpj) {
      if (!cnpj) return ''
      const cleaned = cnpj.replace(/\D/g, '')
      return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2}).*/, '$1.$2.$3/$4-$5')
    }
  },

  mounted() {
    this.loadData(this.search, this.page)
  }
}
</script>

<style scoped>
.deactivated-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.deactivated-page::before {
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

.type-select {
  background-color: white;
}

.search-field {
  background: #D9D9D9;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  position: relative;
  z-index: 5;
}

.search-field .v-field--focused {
  box-shadow: 0 6px 20px rgba(74, 144, 164, 0.25) !important;
  transform: translateY(-2px);
}

.search-field .v-field:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.table-container {
  background: white;
  overflow: hidden;
  position: relative;
  z-index: 2;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
}

.deactivated-table {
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
  border-bottom: 2px solid #e0e0e0;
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

.reactivate-btn {
  width: 32px;
  height: 32px;
  background-color: #4caf50;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.reactivate-btn:hover {
  background-color: #45a049;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.reactivate-icon {
  width: 20px;
  height: 20px;
  filter: brightness(0) invert(1);
}

.table-footer {
  border-top: 1px solid #e0e0e0;
  background: linear-gradient(180deg, #fafbfc 0%, #f4f6f8 100%);
  min-height: 60px;
  position: relative;
}

.gap-2 {
  gap: 8px;
}

.gap-3 {
  gap: 12px;
}

.v-table > .v-table__wrapper > table > thead > tr > th {
  background-color: #f5f5f5 !important;
  font-weight: 600 !important;
  color: #424242 !important;
}

.v-table > .v-table__wrapper > table > tbody > tr:hover {
  background-color: #f8f9fa !important;
}

.v-application {
  background-color: #f5f5f5 !important;
}

.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

.v-pagination .v-btn {
  margin: 0 2px !important;
}

.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background-color: #f8f9fa !important;
  transform: translateZ(0);
  box-shadow: inset 0 0 0 1px rgba(74, 144, 164, 0.1);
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

.v-pagination .v-btn {
  transition: all 0.2s ease;
}

.v-pagination .v-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Modal de Reativação */
.reactivate-dialog {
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

.dialog-actions .v-btn[color="primary"] {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  box-shadow: 0 4px 12px rgba(24, 135, 180, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="primary"]:hover {
  box-shadow: 0 6px 16px rgba(24, 135, 180, 0.4);
  transform: translateY(-2px);
}

.btn-icon {
  width: 18px;
  height: 18px;
  margin-right: 8px;
  filter: brightness(0) invert(1);
}

@media (max-width: 768px) {
  .filters-bar .d-flex {
    flex-direction: column !important;
    gap: 12px !important;
  }
  
  .search-field {
    max-width: 100% !important;
  }
  
  .deactivated-page {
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
