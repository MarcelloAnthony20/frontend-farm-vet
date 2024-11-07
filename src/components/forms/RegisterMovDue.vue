<template>
    <v-form ref="form" @submit.prevent="submitForm">

        <v-autocomplete class="mb-2 mt-8" v-model="item.name" :items="itemNames"
            :rules="[...requiredRule, ...maxLengthRule]" label="Nome do Item" variant="outlined"
            :no-data-text="'Nenhum item encontrado'" @update:search="fetchItems">
        </v-autocomplete>

        <v-row>
            <v-col cols="12" md="6" style="">
                <v-autocomplete class="mb-2 " v-model="numeroLote" :items="loteNumbersDisplay"
                    :rules="[...requiredRule]" label="Número de Lote" variant="outlined"
                    :no-data-text="'Nenhum lote encontrado'" @change="fetchLots">
                </v-autocomplete>
            </v-col>

            <v-col cols="12" md="6" style="">
                <v-text-field class="mb-2" v-model="outDate" :rules="[...requiredRule]" label="Data de Saída"
                    variant="outlined" type="date"></v-text-field>
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12" md="6" style="">
                <v-text-field disabled class="mb-2" v-model="dueDate" label="Data de Vencimento" variant="outlined"
                    type="date"></v-text-field>

            </v-col>

            <v-col cols="12" md="6" style="">
                <v-text-field class="mb-2" v-model="quantity" :rules="[...requiredRule, ...numberRule]"
                    label="Quantidade" variant="outlined"></v-text-field>

            </v-col>

        </v-row>



        <v-textarea class="mb-2" v-model="observation" label="Observação" variant="outlined"></v-textarea>


        <v-row justify="space-between">
            <v-col cols="12" md="2" sm="3">
                <v-btn color="grey" @click="cancel" block>
                    Cancelar
                </v-btn>
            </v-col>
            <v-col cols="12" md="2" sm="3">
                <v-btn color="primary" type="submit" :loading="loading" block>
                    Salvar
                </v-btn>
            </v-col>
        </v-row>
    </v-form>

</template>

<script>

import apiItem from '@/services/apiItem';
import apiLote from '@/services/apiLote';
import apiMov from '@/services/apiMov';


export default {
    props: {
        initialData: {
            type: Object,
            default: () => ({
                outDate: '',
                dueDate: '',
                observation: '',
                quantity:''
            })
        },

    },
    data() {
        return {

            item: {
                name: '',
                itemId: null
            },
            itemNames: [],
            itemList: [],
            loteNumbers: [], // Lista de números de lotes filtrados
            loteNumbersDisplay: [],
            numeroLote: '', // Número do lote selecionado
            selectedLoteId: null,


            ...this.initialData,
            numberRule: [
                v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
                v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
            ],
            requiredRule: [
                v => !!v || 'Este campo é obrigatório',
            ],
            maxLengthRule: [
                v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
            ],

            loading: false
        };
    },

    // Quando numeroLote mudar, chama o updateDueDate
    watch: {
        numeroLote(newLote) {
            this.updateDueDate(newLote);
        },

    },


    methods: {

        fetchItems(query) {
            apiItem.getSearchItems(query).then(res => {
                this.itemList = res.map(item => ({
                    id: item.id,
                    name: item.nome,
                }));
                this.itemNames = res.map(item => item.nome);

                const selectedItem = this.itemList.find(i => i.name === query);
                if (selectedItem) {
                    this.item.name = selectedItem.name;
                    this.item.itemId = selectedItem.id;
                    this.fetchLots(this.item.itemId); // Busca lotes após selecionar o item
                }
            });

        },

        fetchLots(itemId) {
            apiLote.getLotesByItemId(itemId).then(res => {
                if (res.success && Array.isArray(res.data)) {
                    this.loteNumbers = res.data.map(lote => ({
                        numero_lote: lote.numero_lote,
                        lote_id: lote.id,
                        data_vencimento: lote.data_vencimento
                    }));

                    this.loteNumbersDisplay = this.loteNumbers.map(lote => lote.numero_lote);

                } else {
                    console.error('Erro ao obter lotes:', res);
                }
            }).catch(error => {
                console.error('Erro ao buscar lotes:', error);

            });
        },

        updateItemId(selectedItemName) {
            console.log('miau')
            // Quando um item é selecionado, busca o ID e atualiza os lotes
            const selectedItem = this.itemList.find(i => i.name === selectedItemName);
            if (selectedItem) {
                this.item.itemId = selectedItem.id;
                this.fetchLots(this.item.itemId);
            }
        },

        updateDueDate() {
            const selectedLote = this.loteNumbers.find(lote => lote.numero_lote === this.numeroLote);

            if (selectedLote) {
                this.dueDate = selectedLote.data_vencimento;
            } else {
                this.dueDate = '';
            }
        },

        cancel() {
            this.$router.push('/movimentacao')
        },
        async submitForm() {

            const { valid } = await this.$refs.form.validate();

            // Localiza o lote_id associado ao numeroLote selecionado
            const selectedLote = this.loteNumbers.find(lote => lote.numero_lote === this.numeroLote);
            const loteId = selectedLote ? selectedLote.lote_id : null;

            if (valid) {
                this.loading = true;
                const baseData = {

                    numero_lote: this.numeroLote,
                    item_id: this.item.itemId,
                    data: this.outDate,
                    observacao: this.observation,
                    tipo_movimentacao: "vencimento",
                    lote_id: loteId,
                    data_vencimento: this.dueDate,
                    quantidade: this.quantity
                }

                console.log(baseData);

                this.$emit('submitForm', Object.entries(baseData)
                    .reduce((acc, [key, value]) => {
                        if (value) acc[key] = value;
                        return acc;
                    }, {}));
            } else {
                console.log('Erro na validação do formulário.');
            }

            this.loading = false;

        }
    },

    mounted() {
        this.fetchItems();

    }

}
</script>