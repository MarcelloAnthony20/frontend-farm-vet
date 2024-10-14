<template>
    <v-dialog v-model="dialog" max-width="80%">
        <v-card>
            <v-card-text>
                <v-stepper>
                    <v-stepper-header>                     
                            Visualizar Item
                    </v-stepper-header>
                </v-stepper>
            </v-card-text>
        </v-card>

        <v-card>
            <v-card-title class="headline">
                {{ item.nome }}
                <v-spacer></v-spacer>
            </v-card-title>

            <v-divider></v-divider>

            <v-card-text style="border: none;">
                <v-stepper v-model="activeStep" style="border: none;">
                    <v-stepper-items>
                        <v-stepper-content step="1">
                            <v-row>
                                <v-col cols="12" md="6">
                                    <div><strong>Movimentação ID:</strong> {{ item.movimentacao_id }}</div>
                                    <div><strong>Item ID:</strong> {{ item.item_id }}</div>
                                    <div><strong>Fornecedor:</strong> {{ item.fornecdeor }}</div>
                                    <div><strong>Setor:</strong> {{ item.setor }}</div>
                                    <div><strong>Lote:</strong> {{ item.lote }}</div>
                                    <div><strong>Data de Recebimento:</strong> {{ item.data_recebimento }}</div>


                                </v-col>

                               
                            </v-row>

                            
                        </v-stepper-content>

                       

                    </v-stepper-items>
                </v-stepper>
            </v-card-text>
        </v-card>
    </v-dialog>
</template>

<script>
export default {
    props: {
        item: {
            type: Object,
            required: true
        },
        value: {
            type: Boolean,
            required: true
        }
    },
    data() {
        return {
            dialog: this.value,
            activeStep: 1 // Controla o step do stepper
        };
    },
    watch: {
        value(val) {
            this.dialog = val;
        },
        dialog(val) {
            this.$emit('input', val);
        }
    },
    methods: {
        goToNextStep() {
            this.activeStep = 2;
        }
    }
};
</script>

<style scoped>
.headline {
    font-weight: bold;
    font-size: 24px;
}
</style>