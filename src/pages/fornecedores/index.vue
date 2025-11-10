<template>
  <div class="suppliers-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Fornecedores</h1>
        <p class="page-subtitle">Use os filtros para facilitar a busca</p>
      </div>

      <!-- Conteúdo Principal -->
      <div class="content-card">
        <!-- Barra de filtros e ações -->
        <div class="filters-bar mb-4">
          <div class="d-flex align-center gap-3">
            <v-spacer />

            <!-- Campo de pesquisa -->
            <v-text-field
              id="search-input"
              v-model="query"
              @update:model-value="() => loadData(query, 1)"
              placeholder="Pesquisar"
              prepend-inner-icon="mdi-magnify"
              hide-details
              variant="lined"
              density="compact"
              class="search-field"
              style="max-width: 500px"
            />

            <v-spacer />

            <!-- Botão Adicionar Fornecedor -->
            <v-btn
              color="success"
              prepend-icon="mdi-plus"
              class="add-btn"
              @click="openForm()"
            >
              Novo fornecedor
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
          <v-table v-else-if="suppliers.length !== 0" class="suppliers-table">
            <thead>
              <tr class="table-header">
                <th class="text-left table-header-cell">ID</th>
                <th class="text-left table-header-cell">Nome</th>
                <th class="text-left table-header-cell">Telefone</th>
                <th class="text-left table-header-cell">CNPJ</th>
                <th class="text-left table-header-cell">Email</th>
                <th class="text-center table-header-cell">Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="supplier in pageSuppliers"
                :key="supplier.fornecedor_id"
                class="table-row"
              >
                <td class="table-cell">{{ supplier.fornecedor_id }}</td>
                <td class="table-cell">{{ supplier.nome }}</td>
                <td class="table-cell">{{ formatPhone(supplier.telefone) }}</td>
                <td class="table-cell">{{ formatCNPJ(supplier.cnpj) }}</td>
                <td class="table-cell">{{ supplier.email }}</td>
                <td class="table-cell text-center">
                  <v-menu>
                    <template v-slot:activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon
                        variant="text"
                        size="small"
                        class="gear-btn"
                      >
                        <img
                          src="@/assets/icons/engrenagem.svg"
                          alt="Ações"
                          class="gear-icon"
                        />
                      </v-btn>
                    </template>
                    <v-list density="compact" class="action-menu">
                      <v-list-item
                        @click="onEdit(supplier)"
                        class="menu-item-edit"
                      >
                        <template v-slot:prepend>
                          <v-icon color="primary">mdi-pencil</v-icon>
                        </template>
                        <v-list-item-title>Editar</v-list-item-title>
                      </v-list-item>
                      <v-list-item
                        @click="onDelete(supplier.fornecedor_id)"
                        class="menu-item-delete"
                      >
                        <template v-slot:prepend>
                          <v-icon color="warning">mdi-archive</v-icon>
                        </template>
                        <v-list-item-title>Desativar</v-list-item-title>
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </td>
              </tr>
            </tbody>
          </v-table>

          <!-- Mensagens de erro ou vazio -->
          <div v-else class="empty-state text-center pa-8">
            <div v-if="errorMessage">
              <v-icon size="64" color="error" class="mb-4"
                >mdi-alert-circle-outline</v-icon
              >
              <p class="text-h6 mb-2">Erro ao carregar fornecedores</p>
              <p class="text-body-2 text-grey-darken-1">
                Um erro ocorreu no sistema. Por favor, tente novamente mais
                tarde.
              </p>
            </div>
            <div v-else>
              <v-icon size="64" color="primary" class="mb-4"
                >mdi-folder-open-outline</v-icon
              >
              <p class="text-h6 mb-2">Nenhum fornecedor encontrado</p>
              <p class="text-body-2 text-grey-darken-1">
                {{
                  query
                    ? "Não há fornecedores que correspondam à sua busca."
                    : "Ainda não há fornecedores cadastrados no sistema."
                }}
              </p>
            </div>
          </div>

          <!-- Footer com paginação -->
          <div v-if="suppliers.length !== 0" class="table-footer">
            <div class="d-flex align-center justify-space-between pa-4">
              <div class="d-flex align-center gap-2">
                <span class="text-body-2">Itens por página:</span>
                <v-select
                  v-model="itemsPerPage"
                  :items="[10, 25, 50]"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="width: 70px"
                  @update:model-value="onItemsPerPageChange"
                />
              </div>

              <div class="text-body-2">
                {{ Math.min((page - 1) * itemsPerPage + 1, totalItems) }} -
                {{ Math.min(page * itemsPerPage, totalItems) }} de
                {{ totalItems }}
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

  <SupplierForm
    v-model="dialog"
    :loading="loading"
    :newSupplier="currentSupplier"
    :isEdit="!!editingId"
    :serverErrors="serverErrors"
    @submitForm="onSubmitForm"
    @clearServerError="clearServerError"
  />

  <!-- Modal de Confirmação de Desativação -->
  <v-dialog v-model="deleteDialog" max-width="500px" persistent>
    <v-card class="deactivate-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <span>Desativar Fornecedor</span>
          <v-btn
            icon
            variant="text"
            size="small"
            @click="cancelDelete"
            :disabled="loading"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>

      <v-card-text class="dialog-content">
        <div class="confirmation-message">
          <v-icon size="48" color="warning" class="mb-4"
            >mdi-alert-circle-outline</v-icon
          >
          <p class="text-h6 mb-2">
            Tem certeza que deseja desativar o Fornecedor selecionado?
          </p>
          <p class="text-body-2 text-grey-darken-1">
            Esta ação irá remover o fornecedor das listagens principais, mas
            poderá ser reativado posteriormente.
          </p>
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
          @click="confirmDelete"
          :loading="loading"
          :disabled="loading"
        >
          <v-icon left>mdi-archive</v-icon>
          DESATIVAR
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
import SupplierForm from "@/components/forms/SupplierForm.vue";
import apiSupplier from "@/services/apiSupplier";

export default {
  components: { SupplierForm },

  data() {
    return {
      dialog: false,
      deleteDialog: false,
      supplierToDelete: null,
      loading: false,
      currentSupplier: { name: "", phone: "", cnpj: "", email: "" },
      editingId: null,
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: "",
      errorMessage: false,
      suppliers: [],
      pageSuppliers: [],
      page: 1,
      maxPage: 0,
      itemsPerPage: 10,
      totalItems: 0,
      query: "",
      serverErrors: {},
    };
  },

  methods: {
    openForm() {
      this.editingId = null;
      this.currentSupplier = { name: "", phone: "", cnpj: "", email: "" };
      this.serverErrors = {};
      this.snackMessage = "";
      this.snackbarError = false;
      this.dialog = true;
    },

    onEdit(supplier) {
      this.editingId = supplier.fornecedor_id;
      this.currentSupplier = {
        name: supplier.nome,
        phone: supplier.telefone,
        cnpj: supplier.cnpj,
        email: supplier.email,
      };
      this.serverErrors = {};
      this.snackMessage = "";
      this.snackbarError = false;
      this.dialog = true;
    },

    onDelete(id) {
      this.supplierToDelete = id;
      this.deleteDialog = true;
    },

    cancelDelete() {
      this.deleteDialog = false;
      this.supplierToDelete = null;
    },

    async confirmDelete() {
      if (!this.supplierToDelete) return;

      this.loading = true;
      try {
        const res = await apiSupplier.deleteSupplier(this.supplierToDelete);
        if (res.success) {
          this.snackMessage = "Fornecedor desativado com sucesso!";
          this.snackbarSuccess = true;
          this.deleteDialog = false;
          this.supplierToDelete = null;
          await this.loadData(this.query, this.page);
        } else {
          this.snackMessage = res.message || "Erro ao desativar fornecedor.";
          this.snackbarError = true;
        }
      } catch (error) {
        this.snackMessage = "Erro inesperado ao desativar fornecedor.";
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },

    async onSubmitForm(payload) {
      this.loading = true;
      this.serverErrors = {}; // Limpa erros anteriores
      this.snackMessage = "";
      this.snackbarError = false;

      try {
        let res;
        if (this.editingId) {
          res = await apiSupplier.updateSupplier(this.editingId, payload);
        } else {
          res = await apiSupplier.addSupplier(payload);
        }

        if (res.success) {
          this.dialog = false;
          this.snackMessage = this.editingId
            ? "Fornecedor atualizado com sucesso!"
            : "Fornecedor adicionado com sucesso!";
          this.snackbarSuccess = true;
          this.page = 1;
          await this.loadData(this.query, this.page);
        } else {
          // NÃO fecha o dialog quando há erro
          const errors = res.errors || {};
          this.serverErrors = errors; // Passa os erros para o componente filho

          if (errors.nome && errors.nome._isUnique) {
            this.snackMessage = "Já existe um fornecedor com esse nome.";
          } else if (errors.cnpj && errors.cnpj._isUnique) {
            this.snackMessage = "Esse CNPJ já está cadastrado.";
          } else if (errors.email && errors.email._isUnique) {
            this.snackMessage = "Esse e-mail já está em uso.";
          } else if (errors.telefone && errors.telefone._isUnique) {
            this.snackMessage = "Esse telefone já está em uso.";
          } else {
            this.snackMessage = res.message || "Ocorreu um erro.";
          }
          this.snackbarError = true;
        }
      } catch (error) {
        const responseData = error.response?.data || {};
        const errors = responseData.errors || {};
        this.serverErrors = errors;

        if (errors.cnpj && errors.cnpj._isUnique) {
          this.snackMessage = "Esse CNPJ já está cadastrado.";
        } else if (errors.nome && errors.nome._isUnique) {
          this.snackMessage = "Já existe um fornecedor com esse nome.";
        } else {
          this.snackMessage =
            responseData.message || "Erro inesperado no servidor.";
        }
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },

    async loadData(query, page = 1) {
      this.errorMessage = false;
      this.loading = true;
      try {
        const response = await apiSupplier.searchSupplier(
          query,
          page,
          this.itemsPerPage
        );

        if (!response || !Array.isArray(response.data)) {
          throw new Error("Resposta inválida ao buscar fornecedores");
        }

        const { data, pagination } = response;

        this.suppliers = data;
        this.pageSuppliers = data;
        this.totalItems = pagination?.total_fornecedor ?? data.length;
        this.maxPage = pagination?.total_pages ?? (data.length ? 1 : 0);
        this.page = pagination?.current_page ?? 1;
      } catch (error) {
        this.errorMessage = true;
        this.suppliers = [];
        this.pageSuppliers = [];
        this.totalItems = 0;
        this.maxPage = 0;
        this.page = 1;
      } finally {
        this.loading = false;
      }
    },

    pageChange(page) {
      this.loadData(this.query, page);
    },

    onItemsPerPageChange() {
      this.page = 1;
      this.loadData(this.query, 1);
    },

    formatPhone(phone) {
      if (!phone) return "";
      const cleaned = phone.replace(/\D/g, "");
      return cleaned.replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3");
    },

    formatCNPJ(cnpj) {
      if (!cnpj) return "";
      const cleaned = cnpj.replace(/\D/g, "");
      return cleaned.replace(
        /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2}).*/,
        "$1.$2.$3/$4-$5"
      );
    },

    clearServerError(field) {
      if (this.serverErrors[field]) {
        this.serverErrors = { ...this.serverErrors };
        delete this.serverErrors[field];
      }
    },
  },

  mounted() {
    this.loadData(this.query, this.page);
  },
};
</script>

<style scoped>
.suppliers-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.suppliers-page::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(
      circle at 30% 20%,
      rgba(74, 144, 164, 0.05) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 70% 80%,
      rgba(91, 163, 184, 0.05) 0%,
      transparent 50%
    );
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 40px;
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
  background: #d9d9d9;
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

.suppliers-table {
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

.gear-btn {
  width: 32px;
  height: 32px;
  background-color: #1887b4;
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

.menu-item-edit:hover {
  background-color: rgba(25, 118, 210, 0.08);
}

.menu-item-delete:hover {
  background-color: rgba(255, 152, 0, 0.08);
}

/* Modal de Desativação */
.deactivate-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.dialog-title {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%);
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

/* Estilos já definidos acima para .action-btn */

/* Estado vazio */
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

/* Estilo da paginação com efeito de sobreposição */
.v-pagination .v-btn {
  transition: all 0.2s ease;
}

.v-pagination .v-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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

  .suppliers-page {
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
