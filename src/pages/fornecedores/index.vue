<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" align-self="center">
            <v-text-field
              id="search-input"
              v-model="query"
              label="Pesquisar"
              @update:model-value="() => loadData(query, 1, true)"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="4" md="3" align-self="center">
            <v-btn color="green" text @click="openForm()">Adicionar Fornecedor</v-btn>
          </v-col>

          <v-col cols="12" v-if="loading" class="mt-4 text-center">
            <v-progress-circular indeterminate color="primary" />
          </v-col>

          <v-col cols="12" v-else>
            <v-table v-if="suppliers.length">
              <thead>
                <tr>
                  <th class="text-center">ID</th>
                  <th class="text-center">Nome</th>
                  <th class="text-center">Telefone</th>
                  <th class="text-center">CNPJ</th>
                  <th class="text-center">Email</th>
                  <th class="text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="supplier in pageSuppliers"
                  :key="supplier.fornecedor_id"
                  class="text-center"
                >
                  <td>{{ supplier.fornecedor_id }}</td>
                  <td>{{ supplier.nome }}</td>
                  <td>{{ formatPhone(supplier.telefone) }}</td>
                  <td>{{ formatCNPJ(supplier.cnpj) }}</td>
                  <td>{{ supplier.email }}</td>
                  <td class="text-center">
                    <v-tooltip text="Editar">
                      <template #activator="{ props }">
                        <v-btn
                          icon="mdi-pencil-box"
                          variant="text"
                          v-bind="props"
                          @click="onEdit(supplier)"
                        />
                      </template>
                    </v-tooltip>

                    <v-tooltip text="Excluir">
                      <template #activator="{ props }">
                        <v-btn
                          icon="mdi-delete"
                          variant="text"
                          color="error"
                          v-bind="props"
                          @click="onDelete(supplier.fornecedor_id)"
                        />
                      </template>
                    </v-tooltip>
                  </td>
                </tr>
              </tbody>
            </v-table>

            <p v-else-if="errorMessage" class="mt-4 text-center">
              Um erro ocorreu no sistema, tente novamente mais tarde.
            </p>
            <p v-else class="mt-4 text-center">Não há fornecedores cadastrados.</p>
          </v-col>

          <v-col cols="12" v-if="suppliers.length">
            <v-pagination
              v-model="page"
              :length="maxPage"
              @update:model-value="pageChange"
            />
          </v-col>
        </v-row>
      </v-container>
    </v-col>
  </v-row>

  <SupplierForm
    v-model="dialog"
    :loading="loading"
    :newSupplier="currentSupplier"
    :isEdit="!!editingId"
    @submitForm="onSubmitForm"
  />

  <v-snackbar v-model="snackbarSuccess" timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import SupplierForm from '@/components/forms/SupplierForm.vue'
import apiSupplier from '@/services/apiSupplier'

export default {
  components: { SupplierForm },

  data() {
    return {
      dialog: false,
      loading: false,
      currentSupplier: { name: '', phone: '', cnpj: '', email: '' },
      editingId: null,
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
    }
  },

  methods: {
    openForm() {
      this.editingId = null
      this.currentSupplier = { name: '', phone: '', cnpj: '', email: '' }
      this.dialog = true
    },

    onEdit(supplier) {
      this.editingId = supplier.fornecedor_id
      this.currentSupplier = {
        name:  supplier.nome,
        phone: supplier.telefone,
        cnpj:  supplier.cnpj,
        email: supplier.email
      }
      this.dialog = true
    },

    async onDelete(id) {
      if (!confirm('Deseja realmente excluir este fornecedor?')) return
      this.loading = true
      try {
        const res = await apiSupplier.deleteSupplier(id)
        if (res.success) {
          this.snackMessage = 'Fornecedor excluído com sucesso!'
          this.snackbarSuccess = true
          await this.loadData(this.query, this.page, true)
        } else {
          this.snackMessage = res.message || 'Erro ao excluir fornecedor.'
          this.snackbarError = true
        }
      } catch {
        this.snackMessage = 'Erro inesperado ao excluir fornecedor.'
        this.snackbarError = true
      } finally {
        this.loading = false
      }
    },

    async onSubmitForm(payload) {
      this.loading = true
      try {
        let res
        if (this.editingId) {
          res = await apiSupplier.updateSupplier(this.editingId, payload)
        } else {
          res = await apiSupplier.addSupplier(payload)
        }

        if (res.success) {
          this.dialog = false
          this.snackMessage = this.editingId
            ? 'Fornecedor atualizado com sucesso!'
            : 'Fornecedor adicionado com sucesso!'
          this.snackbarSuccess = true
          this.page = 1
          await this.loadData(this.query, this.page, true)
        } else {
          this.snackMessage = res.message || 'Ocorreu um erro.'
          this.snackbarError = true
        }
      } catch {
        this.snackMessage = 'Erro inesperado no servidor.'
        this.snackbarError = true
      } finally {
        this.loading = false
      }
    },

    async loadData(query, page, isSearch) {
      this.errorMessage = false
      this.loading = true
      try {
        const firstRes = await apiSupplier.searchSupplier(query, 1)
        const total = firstRes.pagination.total_fornecedor
        const perApiPage = 60
        const totalApiPages = Math.ceil(total / perApiPage)
        let allSuppliers = [...firstRes.data]

        if (totalApiPages > 1) {
          const requests = []
          for (let i = 2; i <= totalApiPages; i++) {
            requests.push(apiSupplier.searchSupplier(query, i))
          }
          const results = await Promise.all(requests)
          results.forEach(res => {
            allSuppliers = allSuppliers.concat(res.data)
          })
        }

        this.suppliers = allSuppliers
        this.maxPage = Math.ceil(allSuppliers.length / 10)
        this.apiPage = 1
      } catch {
        this.errorMessage = true
      } finally {
        this.loading = false
      }
      this.page = page
      const perPage = 10
      const start = ((page - 1) % (this.maxPage || 1)) * perPage
      this.pageSuppliers = this.suppliers.slice(start, start + perPage)
    },

    pageChange(page) {
      this.loadData(this.query, page, false)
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
    },
  },

  mounted() {
    this.loadData(this.query, this.page, false)
  }
}
</script>
