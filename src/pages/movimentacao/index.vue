<template>
    <div class="ma-4">
        <v-container>
            <v-row justify="center">
                <v-col cols="12" sm="8" md="6" align-self="center">
                    <v-text-field v-model="search" label="Pesquisar" hide-details></v-text-field>
                </v-col>
                <v-col cols="12" sm="4" md="3" align-self="center">
                    <v-btn class="text-none" color="#0083B0" variant="flat" @click="irParaAdicionarMov">Adicionar
                        Movimentação</v-btn>
                </v-col>
            </v-row>
        </v-container>

        <v-data-table :headers="headers" :items="itens" :search="search" :items-per-page="10" class="elevation-1"
            :footer-props="{ 'items-per-page-options': [10, 25, 50] }">
            <template v-slot:item="{ item }">
                <tr class="text-center">
                    <td>{{ item.movimentacao_id }}</td>
                    <td>{{ item.lote }}</td>
                    <td>{{ item.data_recebimento }}</td>
                    <td>{{ item.tipo_movimentacao }}</td>
                    <td>
                        <div class="d-flex justify-center">
                            <v-btn icon="mdi-eye" variant="text" @click="visualizarItem(item)"></v-btn>
                            <v-btn icon="mdi-pencil-box" variant="text"></v-btn>
                        </div>
                    </td>
                </tr>
            </template>
        </v-data-table>
        <!-- Componente de visualização do item -->
        <ItemViewer :item="selectedItem" v-model="dialog" />
    </div>
</template>
<script>
import MovService from '@/services/apiService'; 
import MovViewer from '@/components/forms/MovViewer.vue'; 
export default {
    components: {
        LotViewer
    },
    data() {
        return {
            search: '',
            itens: [], // Armazena os itens retornados da API
            selectedItem: {},
            dialog: false, // Controle de exibição do popup
            headers: [
                { text: 'Movimentação ID', value: 'movimentacao_id' },
                { text: 'Lote', value: 'lote' },
                { text: 'Data', value: 'data_recebimento' },
                { text: 'Ações', value: 'actions', sortable: false }
            ],
        };
    },
    methods: {
        irParaAdicionarMov() {
            this.$router.push('/movimentacao/adicionar'); 
        },
        async loadItems() {
            try {
                this.itens = await LoteService.getLote(); // Assume que este método já está implementado
            } catch (error) {
                alert('Erro ao buscar itens: ' + error.message);
            }
        },
        visualizarItem(item) {
            this.selectedItem = item; // Define o item a ser visualizado
            this.dialog = true; // Abre o popup
        }
    },
    created() {
        this.loadItems(); // Carrega os itens ao criar o componente
    },
};
</script>
<style scoped>
.text-white {
    color: #000;
}
</style>