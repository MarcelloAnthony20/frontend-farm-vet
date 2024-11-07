<template>
  <div class="ma-4">
    <v-container>
      <v-row justify="center">
        <v-col cols="12" sm="8" md="6" align-self="center">
          <v-text-field v-model="search" label="Pesquisar" hide-details></v-text-field>
        </v-col>
        <v-col cols="12" sm="4" md="3" align-self="center">
          <v-btn class="text-none" @click="openForm" color="green" text="Adicionar Fornecedor" variant="flat"
            block></v-btn>
        </v-col>
      </v-row>
    </v-container>

    <SupplierForm v-model="dialog" :loading="loading" :newSupplier="newSupplier" :value="true"
      @submitForm="addSupplier" />

    <v-table>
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
            Ações
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in suppliers" :key="item.id" class="text-center">
          <td>{{ item.id }}</td>
          <td>{{ item.name }}</td>
          <td>{{ item.phone }}</td>
          <td>{{ item.cnpj }}</td>
          <td>{{ item.email }}</td>
          <td>
            <div class="d-flex justify-center">
              <v-btn icon="mdi-eye" variant="text"></v-btn>
              <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
  </div>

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
      search: '',
      suppliers: [
        {
          id: 1,
          name: 'Frozen Yogurt',
          phone: 67974825619,
          cnpj: 65784726388,
          email: 'exemplo@mail.com',
        },
        {
          id: 2,
          name: 'Frozen Avocado',
          phone: 67976789128,
          cnpj: 15324743388,
          email: 'exemplo@mail.com',
        },
      ],
      valid: false,

      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: '',
    };
  },
  methods: {
    openForm() {
      this.newSupplier = { name: '', phone: '', email: '', cnpj: '' };
      this.dialog = true;
    },
    async addSupplier(supplier) {
      this.loading = true;
      apiSupplier.addSupplier(supplier)
        .then(res => {
          if (res && res.success == true) {
            this.dialog = false;
            this.newSupplier = { name: '', phone: '', email: '', cnpj: '' };
            this.snackMessage = 'Fornecedor adicionado com sucesso!';
            this.snackbarSuccess = true;
          }
          else {
            this.snackMessage = '';
            for (const field in res.errors) {
              if (res.errors.hasOwnProperty(field)) {
                const fieldErrors = res.errors[field];
                for (const errorKey in fieldErrors) {
                  if (fieldErrors.hasOwnProperty(errorKey)) {
                    this.snackMessage = fieldErrors[errorKey];
                  }
                }
              }
            }
            this.snackMessage ? null : this.snackMessage = 'Erro ao adicionar o fornecedor.';
            this.snackbarError = true;
          }
          this.loading = false;
        });
    },
  },
}
</script>
