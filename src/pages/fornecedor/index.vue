<template>
  <div class="ma-4">
    <v-container>
      <v-row justify="center">
        <v-col cols="12" sm="8" md="6" align-self="center">
          <v-text-field v-model="search" label="Pesquisar" hide-details></v-text-field>
        </v-col>
        <v-col cols="12" sm="4" md="3" align-self="center">
          <v-btn class="text-none" color="green" variant="flat">Adicionar Fornecedor</v-btn>
        </v-col>
      </v-row>
    </v-container>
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
        <tr v-for="item in supplier" :key="item.id" class="text-center">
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
</template>

<script>
export default {
  data() {
    return {
      search: '',
      supplier: [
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
    }
  },
}
</script>