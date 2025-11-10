<template>
  <div class="sectors-page">
    <v-container fluid class="pa-4">
      <!-- Cabeçalho -->
      <div class="page-header mb-4">
        <h1 class="page-title">Setores</h1>
        <p class="page-subtitle">
          Selecione uma das opções para mostrar os itens do setor
        </p>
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
              v-model="search"
              @update:model-value="() => loadData(search, 1)"
              placeholder="Pesquisar"
              prepend-inner-icon="mdi-magnify"
              hide-details
              variant="lined"
              density="compact"
              class="search-field"
              style="max-width: 500px"
            />

            <v-spacer />

            <!-- Botão Adicionar Setor -->
            <v-btn
              color="success"
              prepend-icon="mdi-plus"
              class="add-btn"
              @click="openForm()"
            >
              Novo setor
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
          <v-table v-else-if="setores.length !== 0" class="sectors-table">
            <thead>
              <tr class="table-header">
                <th class="text-left table-header-cell">Código</th>
                <th class="text-left table-header-cell">Nome</th>
                <th class="text-center table-header-cell">Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="setor in pageSetores"
                :key="setor.codigo"
                class="table-row"
              >
                <td class="table-cell">{{ setor.codigo }}</td>
                <td class="table-cell">{{ setor.nome }}</td>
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
                        @click="onEdit(setor)"
                        class="menu-item-edit"
                      >
                        <template v-slot:prepend>
                          <v-icon color="primary">mdi-pencil</v-icon>
                        </template>
                        <v-list-item-title>Editar</v-list-item-title>
                      </v-list-item>
                      <v-list-item
                        @click="onDelete(setor.codigo)"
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
              <p class="text-h6 mb-2">Erro ao carregar setores</p>
              <p class="text-body-2 text-grey-darken-1">
                Um erro ocorreu no sistema. Por favor, tente novamente mais
                tarde.
              </p>
            </div>
            <div v-else>
              <v-icon size="64" color="primary" class="mb-4"
                >mdi-folder-open-outline</v-icon
              >
              <p class="text-h6 mb-2">Nenhum setor encontrado</p>
              <p class="text-body-2 text-grey-darken-1 mb-4">
                {{
                  search
                    ? "Não há setores que correspondam à sua busca."
                    : "Ainda não há setores cadastrados no sistema."
                }}
              </p>
              <v-btn
                v-if="!search"
                color="success"
                prepend-icon="mdi-plus"
                @click="openForm()"
              >
                Cadastrar primeiro setor
              </v-btn>
            </div>
          </div>

          <!-- Footer com paginação -->
          <div v-if="setores.length !== 0" class="table-footer">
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

  <!-- Dialog de Formulário -->
  <v-dialog v-model="dialog" max-width="500px" persistent>
    <v-card class="sector-form-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <span>{{ editingCodigo ? "Editar Setor" : "Adicionar Setor" }}</span>
          <v-btn
            icon
            variant="text"
            size="small"
            @click="dialog = false"
            :disabled="loading"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>

      <v-form ref="setorForm" @submit.prevent="onSubmitForm">
        <v-card-text class="dialog-content">
          <div class="form-fields">
            <v-text-field
              v-model="currentSetor.codigo"
              label="Código"
              :rules="codigoRules"
              maxlength="255"
              counter
              required
              variant="outlined"
              density="comfortable"
              @input="clearCodigoError"
            />
            <v-text-field
              v-model="currentSetor.nome"
              label="Nome"
              :rules="nomeRules"
              maxlength="255"
              counter
              required
              variant="outlined"
              density="comfortable"
              @input="clearNomeError"
            />
          </div>
        </v-card-text>

        <v-card-actions class="dialog-actions pa-4">
          <v-btn
            variant="outlined"
            color="grey"
            @click="dialog = false"
            :disabled="loading"
          >
            <v-icon start>mdi-close</v-icon>
            CANCELAR
          </v-btn>
          <v-spacer />
          <v-btn
            variant="flat"
            color="success"
            type="submit"
            :loading="loading"
            :disabled="loading"
          >
            <v-icon start>{{
              editingCodigo ? "mdi-pencil" : "mdi-plus"
            }}</v-icon>
            {{ editingCodigo ? "ATUALIZAR" : "ADICIONAR" }}
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>

  <!-- Modal de Confirmação de Desativação -->
  <v-dialog v-model="deleteDialog" max-width="500px" persistent>
    <v-card class="deactivate-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <span>Desativar Setor</span>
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
            Tem certeza que deseja desativar o Setor selecionado?
          </p>
          <p class="text-body-2 text-grey-darken-1">
            Esta ação irá remover o setor das listagens principais, mas poderá
            ser reativado posteriormente.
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
          <v-icon start>mdi-close</v-icon>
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
          <v-icon start>mdi-archive</v-icon>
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
import apiSector from "@/services/apiSector";

export default {
  data() {
    return {
      dialog: false,
      deleteDialog: false,
      sectorToDelete: null,
      loading: false,
      currentSetor: { codigo: "", nome: "" },
      editingCodigo: null,
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: "",
      errorMessage: false,
      setores: [],
      pageSetores: [],
      page: 1,
      maxPage: 0,
      itemsPerPage: 10,
      totalItems: 0,
      search: "",
      serverCodigoError: null,
      serverNomeError: null,
      codigoRules: [
        (v) => !!v || "O campo Código é obrigatório",
        (v) => !v || v.length <= 255 || "Máximo de 255 caracteres",
        (v) =>
          !v ||
          /^[A-Za-z0-9_-]+$/.test(v) ||
          "Use apenas letras, números, hífen ou underscore",
        () => !this.serverCodigoError || this.serverCodigoError,
      ],
      nomeRules: [
        (v) => !!v || "O campo Nome é obrigatório",
        (v) => !v || v.length <= 255 || "Máximo de 255 caracteres",
        () => !this.serverNomeError || this.serverNomeError,
      ],
    };
  },

  methods: {
    openForm() {
      this.serverCodigoError = null;
      this.serverNomeError = null;
      this.editingCodigo = null;
      this.currentSetor = { codigo: "", nome: "" };
      this.dialog = true;
    },

    onEdit(setor) {
      this.serverCodigoError = null;
      this.serverNomeError = null;
      this.editingCodigo = setor.codigo;
      this.currentSetor = {
        codigo: setor.codigo,
        nome: setor.nome,
      };
      this.dialog = true;
    },

    clearCodigoError() {
      if (this.serverCodigoError) {
        this.serverCodigoError = null;
        // Revalida o formulário para remover o erro visual
        this.$nextTick(() => {
          this.$refs.setorForm?.validate();
        });
      }
    },

    clearNomeError() {
      if (this.serverNomeError) {
        this.serverNomeError = null;
        // Revalida o formulário para remover o erro visual
        this.$nextTick(() => {
          this.$refs.setorForm?.validate();
        });
      }
    },

    onDelete(codigo) {
      this.sectorToDelete = codigo;
      this.deleteDialog = true;
    },

    cancelDelete() {
      this.deleteDialog = false;
      this.sectorToDelete = null;
    },

    async confirmDelete() {
      if (!this.sectorToDelete) return;

      this.loading = true;
      try {
        const res = await apiSector.deleteSector(this.sectorToDelete);
        if (res.success) {
          this.snackMessage = "Setor desativado com sucesso!";
          this.snackbarSuccess = true;
          this.deleteDialog = false;
          this.sectorToDelete = null;
          await this.loadData(this.search, this.page);
        } else {
          this.snackMessage = res.message || "Erro ao desativar setor.";
          this.snackbarError = true;
        }
      } catch (error) {
        this.snackMessage = "Erro inesperado ao desativar setor.";
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },

    async onSubmitForm() {
      // Valida o formulário antes de enviar
      const { valid } = await this.$refs.setorForm.validate();
      if (!valid) {
        this.snackMessage = "Por favor, corrija os erros no formulário.";
        this.snackbarError = true;
        return;
      }

      this.loading = true;
      try {
        if (this.editingCodigo) {
          await apiSector.editSector(
            this.editingCodigo,
            this.currentSetor.nome,
            this.currentSetor.codigo
          );
          this.snackMessage = "Setor atualizado com sucesso!";
        } else {
          await apiSector.createSector(this.currentSetor);
          this.snackMessage = "Setor adicionado com sucesso!";
        }
        this.dialog = false;
        this.snackbarSuccess = true;
        this.page = 1;
        await this.loadData(this.search, this.page);
      } catch (error) {
        const responseData = error.response?.data || {};
        const errors = responseData.errors || {};
        const errorMsg = responseData.message || error.message || "";

        // Limpa erros anteriores
        this.serverCodigoError = null;
        this.serverNomeError = null;

        // Verifica erros específicos de duplicação
        if (errors.codigo) {
          const codigoError =
            errors.codigo._isUnique || errors.codigo[0] || errors.codigo;
          const errorMessage =
            typeof codigoError === "string"
              ? codigoError
              : "Já existe um setor com esse código.";
          this.serverCodigoError = errorMessage;
          this.snackMessage = errorMessage;
        } else if (errors.nome) {
          const nomeError =
            errors.nome._isUnique || errors.nome[0] || errors.nome;
          const errorMessage =
            typeof nomeError === "string"
              ? nomeError
              : "Já existe um setor com esse nome.";
          this.serverNomeError = errorMessage;
          this.snackMessage = errorMessage;
        } else if (
          errorMsg.includes("Já existe") ||
          errorMsg.includes("único") ||
          errorMsg.includes("Já existente")
        ) {
          this.snackMessage = errorMsg;
        } else {
          this.snackMessage = errorMsg || "Erro ao salvar setor.";
        }

        // Revalida o formulário para mostrar os erros nos campos
        this.$nextTick(() => {
          this.$refs.setorForm?.validate();
        });

        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },

    async loadData(query, page = 1) {
      this.errorMessage = false;
      this.loading = true;
      try {
        const response = await apiSector.searchSectors({
          query,
          page,
          limit: this.itemsPerPage,
        });

        if (!response || !Array.isArray(response.data)) {
          throw new Error("Resposta inválida ao buscar setores");
        }

        const { data, pagination } = response;

        this.setores = data;
        this.pageSetores = data;
        this.totalItems = pagination?.total_setores ?? data.length;
        this.maxPage = pagination?.total_pages ?? (data.length ? 1 : 0);
        this.page = pagination?.current_page ?? 1;
      } catch (error) {
        this.errorMessage = true;
        this.setores = [];
        this.pageSetores = [];
        this.totalItems = 0;
        this.maxPage = 0;
        this.page = 1;
      } finally {
        this.loading = false;
      }
    },

    pageChange(page) {
      this.loadData(this.search, page);
    },

    onItemsPerPageChange() {
      this.page = 1;
      this.loadData(this.search, 1);
    },
  },

  mounted() {
    this.loadData(this.search, this.page);
  },
};
</script>

<style scoped>
.sectors-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.sectors-page::before {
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

.sectors-table {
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

/* Modal de Formulário */
.sector-form-dialog {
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

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.dialog-actions .v-btn[color="success"] {
  background: linear-gradient(135deg, #4caf50 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="success"]:hover {
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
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

.v-btn.filter-btn {
  height: 40px !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
}

.v-text-field.search-field .v-field__input {
  padding: 8px 12px !important;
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

/* Estilos dos campos de formulário */
:deep(.v-field--variant-outlined) {
  background-color: #fafafa;
  border-radius: 8px;
}

:deep(.v-field--variant-outlined .v-field__outline) {
  border-color: #e0e0e0;
}

:deep(.v-field--variant-outlined.v-field--focused .v-field__outline) {
  border-color: #1887b4;
  border-width: 2px;
}

:deep(.v-label) {
  color: #424242;
  font-weight: 500;
}

:deep(.v-field--variant-outlined .v-field__input) {
  padding: 12px 16px;
  font-size: 14px;
}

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

  .sectors-page {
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
