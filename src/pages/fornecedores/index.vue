<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" align-self="center">
            <v-text-field id="search-input" v-model="query" label="Pesquisar" @update:model-value="loadData(query, 1, 1)"
              hide-details></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="3" align-self="center">
            <v-btn class="text-none" @click="openForm" color="green" text="Adicionar Fornecedor" block></v-btn>
          </v-col>

          <v-col cols="12" v-if="loading" class="mt-4 text-center text-body-1">
            <v-progress-circular color="primary" indeterminate></v-progress-circular>
          </v-col>
          <v-col cols="12" v-else>
            <v-table id="supplier-table" v-if="suppliers.length != 0">
              <thead>
                <tr>
                  <th class="text-center">
                    ID
                  </th>
                  <th class="text-center">
                    Nome
                  </th>
                  <th class="text-center">
                    Telefone
                  </th>
                  <th class="text-center">
                    CNPJ
                  </th>
                  <th class="text-center">
                    Email
                  </th>
                  <th class="text-center">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(supplier, index) in pageSuppliers" :key="supplier.id" :data-cy="'supplier-row-' + supplier.id" class="text-center">
                  <td>{{ supplier.fornecedor_id }}</td>
                  <td>{{ supplier.nome }}</td>
                  <td>{{ supplier.telefone }}</td>
                  <td>{{ supplier.cnpj }}</td>
                  <td>{{ supplier.email }}</td>
                  <td>
                    <div class="d-flex justify-center">
                      <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
                    </div>
                  </td>
                </tr>
              </tbody>
            </v-table>
            <p v-else-if="errorMessage" class="mt-4 text-center text-body-1">Um erro ocorreu no sistema, tente novamente
              mais tarde</p>
            <p v-else class="mt-4 text-center text-body-1">Não há fornecedores cadastrados</p>
          </v-col>
          <v-col v-if="suppliers.length != 0" cols="12">
            <v-pagination v-model="page" active-color="blue" :length="maxPage"
              @update:model-value="pageChange"></v-pagination>
          </v-col>
        </v-row>
      </v-container>
    </v-col>
  </v-row>

  <SupplierForm v-model="dialog" :loading="loading" :newSupplier="newSupplier" 
    @submitForm="addSupplier" />

  <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import SupplierForm from '@/components/forms/SupplierForm.vue';
import apiSupplier from '@/services/apiSupplier';

export default {
  data() {
    return {
      dialog: false,
      loading: false,
      newSupplier: {
        name: '',
        phone: '',
        cnpj: '',
        email: '',
      },
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: '',
      errorMessage: false,
      suppliers: [],
      pageSuppliers: [],
      page: 1,
      apiPage: 0,
      maxPage: 0,
      query: ''
    };
  },
  methods: {
    openForm() {
      this.newSupplier = { name: '', phone: '', email: '', cnpj: '' };
      this.dialog = true;
    },

    async addSupplier(supplier) {
      this.loading = true;
      try {
        const res = await apiSupplier.addSupplier(supplier);
        if (res && res.success === true) {
          this.dialog = false;
          this.newSupplier = { name: '', phone: '', email: '', cnpj: '' };
          this.snackMessage = 'Fornecedor adicionado com sucesso!';
          this.snackbarSuccess = true;
          this.page = 1;
          await this.loadData(this.query, this.page, 1);
        } else {
          this.snackMessage = '';
          if (res && res.errors) {
            for (const field in res.errors) {
              if (res.errors.hasOwnProperty(field)) {
                const fieldErrors = res.errors[field];
                for (const errorKey in fieldErrors) {
                  if (fieldErrors.hasOwnProperty(errorKey)) {
                    this.snackMessage += `${fieldErrors[errorKey]} `;
                  }
                }
              }
            }
          }
          this.snackMessage = this.snackMessage || 'Erro ao adicionar o fornecedor.';
          this.snackbarError = true;
        }
      } catch (error) {
        console.error('Error adding supplier:', error);
        this.snackMessage = 'Ocorreu um erro inesperado ao adicionar o fornecedor.';
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },

    async loadData(query, page, isSearch) {
      const apiPage = Math.ceil(page / 10);
      const newMaxPage = Math.ceil((this.suppliers.length + 1) / 10);
      if (this.apiPage !== apiPage || isSearch || this.suppliers.length === 0) {
        this.errorMessage = false;
        this.loading = true;
        try {
          const res = await apiSupplier.searchSupplier(query, apiPage);
          this.apiPage = apiPage;
          this.suppliers = res.data;
          this.maxPage = Math.ceil(res.pagination.total_fornecedor / 10);
        } catch (error) {
          this.errorMessage = true;
          console.error('Error loading data:', error);
          this.loading = false;
        }
        this.loading = false;
      }
      this.page = page;
      const itemsPerPage = 10;
      const startIdx = ((page - 1) % (this.maxPage > 0 ? this.maxPage : 1)) * itemsPerPage;
      this.pageSuppliers = this.suppliers.slice(startIdx, startIdx + itemsPerPage);
    },

    pageChange(page) {
      this.loadData(this.query, page, 0);
    },
  },
  mounted() {
    this.loadData(this.query, this.page, 0);
  }
}
</script>
