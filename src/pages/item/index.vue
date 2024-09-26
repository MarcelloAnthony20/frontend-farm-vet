<template>
     <div class="ma-4">
        <v-container>
        <v-row justify="center">
            <v-col cols="12" sm="8" md="6" align-self="center">
            <v-text-field v-model="search" label="Pesquisar" hide-details></v-text-field>
            </v-col>
            <v-col cols="12" sm="4" md="3" align-self="center">
            <v-btn class="text-none" color=#0083B0 variant="flat" @click="irParaAdicionarItem">Adicionar Item</v-btn>
            </v-col>
        </v-row>
        </v-container>
        <v-table>
        <thead style="background-color: #0083B0;">
            <tr>
            <th class="text-center">
                Cod
            </th>
            <th class="text-center">
                Produto
            </th>
            <th class="text-center">
                CodCATMAT
            </th>
            <th class="text-center">
                Unidade
            </th>
            <th class="text-center">
                Grupo
            </th>
            <th class="text-center">
                Ações
            </th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="item in itens" :key="item.id" class="text-center">
            <td>{{ item.id }}</td>
            <td>{{ item.nome }}</td>
            <td>{{ item.codigo_catmat }}</td>
            <td>{{ item.unidade }}</td>
            <td>{{ item.tipo_item }}</td>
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
import ItemService from '@/services/apiService.ts';  // Importa o serviço

export default {
  data() {
    return {
      form: {
        nome: '',
        codigo_catmat: '',
        estoque_minimo: 0,
        is_ativo: true,
        is_controlado: false,
        unidade: '',
        tipo_item: '',
      },
      itens: [],  // Armazena os itens retornados da API
    };
  },
  methods: {

    // Chama o método de buscar itens
    async loadItems() {
      try {
        this.itens = await ItemService.getItems();
      } catch (error) {
        alert(error.message);
      }
    },
  },
  created() {
    this.loadItems();  // Carrega os itens ao carregar o componente
  },
};
</script>
