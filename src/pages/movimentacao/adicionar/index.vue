<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row justify="space-between">
          <v-col cols="auto">
            <div class="text-h5">Registrar Movimentação</div>
          </v-col>
          <v-col cols="auto">
            <MovementHelper />
          </v-col>
        </v-row>

        <div class="mb-2">Preencha todos os campos abaixo conforme necessário para registrar uma movimentação no
          sistema.</div>
        <v-select v-model="tipoMovimentacao" :items="tiposMovimentacao" label="Selecione o tipo de movimentação"
          outlined></v-select>

        <div v-if="tipoMovimentacao === 'Entrada'">
          <RegisterMovIn @submitForm="movementSubmit" />
        </div>
        <div v-else-if="tipoMovimentacao === 'Vencimento'">
          <RegisterMovDue @submitForm="handleSubmit" />
        </div>
        <div v-else-if="tipoMovimentacao === 'Perda'">
          <RegisterMovLoss @submitForm="handleSubmit" />
        </div>
        <div v-else-if="tipoMovimentacao === 'Saída'">
          <RegisterMovOut @submitForm="movementSubmit" :loading="loading" />
        </div>
      </v-container>
    </v-col>
  </v-row>

  <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import RegisterMovIn from "@/components/forms/RegisterMovIn.vue";
import RegisterMovLoss from "@/components/forms/RegisterMovLoss.vue";
import RegisterMovOut from "@/components/forms/RegisterMovOut.vue";
import RegisterMovDue from "@/components/forms/RegisterMovDue.vue";
import apiLote from "@/services/apiLote";
import apiMovement from "@/services/apiMovement";
import apiMov from "@/services/apiMov";


export default {
  components: {
    RegisterMovIn,
    RegisterMovOut,
    RegisterMovLoss,
    RegisterMovDue,
  },
  data() {
    return {
      loading: false,
      snackbarError: false,
      snackbarSuccess: false,
      snackMessage: '',
      tipoMovimentacao: null,
      tiposMovimentacao: ["Entrada", "Vencimento", "Perda", "Saída"],
    };
  },
  mounted() {
    // Mapeia o valor do query param para o label do select
    const map = {
      entrada: "Entrada",
      saida: "Saída",
      vencimento: "Vencimento",
      perda: "Perda"
    };
    const tipo = this.$route.query.tipo;
    if (tipo && map[tipo.toLowerCase()]) {
      this.tipoMovimentacao = map[tipo.toLowerCase()];
    }
  },
  methods: {
    async movementSubmit(movimentacaoData) {
      try {
        this.loading = true;

        const res = await apiMovement.addMovement(movimentacaoData);

        if (res.status === 'error') {
          this.snackMessage = res.message || 'Erro ao salvar movimentação.';
          this.snackbarError = true;
        } else {
          this.snackMessage = 'Movimentação salva com sucesso!';
          this.snackbarSuccess = true;
          setTimeout(() => this.$router.go(), 2000);
        }

      } catch (e) {
        this.snackMessage = e.message || 'Erro inesperado ao salvar movimentação.';
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },
    async loteSubmit(loteData) {
      apiLote.addLote(loteData).then(res => {
        if (res.status == 'error') {
          this.snackMessage = res.message || 'Um erro inesperado aconteceu.';
          this.snackbarError = true;
        } else {
          this.snackMessage = 'Lote adicionado com sucesso!';
          this.snackbarSuccess = true;

          setTimeout(() => {
            this.$router.go();
          }, 2000);
        }
      });
    },
    async handleSubmit(MovData) {
      this.loading = true;
      apiMov.addMov(MovData)
        .then(res => {
          if (res.status == 'error') {
            this.snackMessage = res.message;
            this.snackbarError = true;
          }
          else {
            this.snackMessage = 'Movimentação adicionada com sucesso!';
            this.snackbarSuccess = true;
            setTimeout(() => {
              this.$router.go();
            }, 2000);

          }
          this.loading = false;
        });
    },
  }
};
</script>