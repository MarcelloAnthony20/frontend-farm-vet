<template>
    <v-row>
        <v-col cols="12">
            <div class="text-h6 mb-4">
                Movimentações dos lotes
            </div>

            <v-progress-circular
                v-if="loadingMovimentacoes"
                indeterminate
                color="primary"
                class="my-4"
            />

            <v-table v-else-if="lote.length > 0">
                <thead>
                    <tr>
                        <th class="text-center">Nome Item</th>
                        <th class="text-center">Nº Lote</th>
                        <th class="text-center">Quantidade</th>
                        <th class="text-center">Data Vencimento</th>
                        <th class="text-center">Data Entrada</th>
                        <th class="text-center">Valor Unitário</th>
                        <th
                            v-if="lote.length > 0 && lote[0].tipo === 'entrada'"
                            class="text-center"
                        >
                            Valor Total
                        </th>
                        <th
                            v-else
                            class="text-center"
                        >
                            Total da Movimentação (R$)
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="mov in lote" :key="mov.movimentacao_id" @click="abrirDetalhes(mov)">
                        <td class="text-center">{{ mov.item_nome || '—' }}</td>
                        <td class="text-center">{{ mov.lote?.numero_lote || '—' }}</td>
                        <td class="text-center">{{ mov.quantidade || '—' }}</td>
                        <td class="text-center">{{ formatarData(mov.lote?.data_vencimento) }}</td>
                        <td class="text-center">{{ formatarData(mov.data) }}</td>
                        <td class="text-center">{{ mov.lote?.valor_unitario != null ? mov.lote.valor_unitario : '—' }}</td>
                        <td
                            v-if="mov.tipo === 'entrada'"
                            class="text-center"
                        >
                            {{ mov.lote?.valor_total != null ? mov.lote.valor_total : '—' }}
                        </td>
                        <td
                            v-else
                            class="text-center"
                        >
                            {{
                                mov.quantidade != null && mov.lote?.valor_unitario != null
                                    ? (mov.quantidade * mov.lote.valor_unitario).toFixed(2)
                                    : '—'
                            }}
                        </td>
                    </tr>
                </tbody>
            </v-table>

            <p v-else class="mt-4 text-center text-body-1">
                Não há lotes registrados para essa movimentação.
            </p>
        </v-col>

        <v-dialog v-model="dialogDetalhe" max-width="500">
            <v-card v-if="movSelecionada">
                <v-btn
                    icon="mdi-close"
                    size="small"
                    class="ma-1"
                    style="position: absolute; top: 0; right: 0; z-index: 10;"
                    @click="dialogDetalhe = false"
                />
                <v-card-title class="headline">
                    Detalhes da Movimentação
                </v-card-title>
                <v-divider />
                <v-card-text>
                    
                    <div class="mb-2"><strong>Nome do Item:</strong> {{ movSelecionada.nome_item || '—' }}</div>
                    <div class="mb-2"><strong>Nº Lote:</strong> {{ movSelecionada.numero_lote || '—' }}</div>
                    <div class="mb-2"><strong>Quantidade:</strong> {{ movSelecionada.quantidade }}</div>
                    <div v-if="movSelecionada.tipo === 'entrada'">
                        <div class="mb-2"><strong>Data Vencimento:</strong> {{ formatarData(movSelecionada.data_vencimento) }}</div>
                        <div class="mb-2"><strong>Data Recebimento:</strong> {{ formatarData(movSelecionada.data_recebimento) }}</div>
                    </div>
                    <div v-else>
                        <div class="mb-2"><strong>Data Movimentação:</strong> {{ formatarData(movSelecionada.data_movimentacao) }}</div>
                    </div>
                    <div class="mb-2"><strong>Valor Total:</strong> {{ movSelecionada.valor_total != null ? movSelecionada.valor_total : '—' }}</div>
                </v-card-text>
            </v-card>
            <v-btn @click="$emit('close')">Fechar</v-btn>
        </v-dialog>
    </v-row>
</template>

<script>
import apiMovement from '@/services/apiMovement';

export default {
    name: 'MovimentacaoLoteViewer',
    props: {
        lote: { type: Object, required: true }
    },
    data() {
        return {
            loadingMovimentacoes: false,
            movimentacoes: [],
            carregado: false,
            dialogDetalhe: false,
            movSelecionada: null
        }
    },
    watch: {
        lote: {
            immediate: true,
            handler(novo) {
                if (novo?.id && !this.carregado) this.carregarMovimentacoes()
            }
        }
    },
    methods: {
        async carregarMovimentacoes() {
            this.loadingMovimentacoes = true
            try {
                const res = await apiMovement.getBatchByBatchId(this.lote.id)
                this.movimentacoes = res.data
                this.carregado = true
            } catch (e) {
                console.error('Erro ao buscar movimentações:', e)
            } finally {
                this.loadingMovimentacoes = false
            }
        },
        abrirDetalhes(mov) {
            this.movSelecionada = mov
            this.dialogDetalhe = true
        },
        formatarData(iso) {
            if (!iso) return '—'
            const [ano, mes, dia] = iso.split('-')
            return `${dia}/${mes}/${ano}`
        }
    }
}
</script>

<style scoped>
.text-h6 {
    font-weight: 600;
    font-size: 18px;
}
.v-card-text {
    font-size: 15px;
    line-height: 1.6;
}
</style>