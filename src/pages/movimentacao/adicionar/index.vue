<template>
  <div class="add-mov-page">
    <v-container fluid class="pa-4">
      <div class="page-header mb-4">
        <h1 class="page-title">Registrar Movimentação</h1>
        <p class="page-subtitle">
          Adicione as informações para o registro da movimentação
        </p>
      </div>
      <div class="content-card">
        <v-select
          v-model="tipoMovimentacao"
          :items="tiposMovimentacao"
          label="Selecione o tipo de movimentação"
          variant="outlined"
        />

        <div v-if="tipoMovimentacao === 'Entrada'">
          <RegisterMovIn @submitForm="movementSubmit" />
        </div>

        <div v-else-if="tipoMovimentacao === 'Vencimento'">
          <RegisterMovDue @submitForm="movementSubmit" />
        </div>

        <div v-else-if="tipoMovimentacao === 'Perda'">
          <RegisterMovLoss @submitForm="movementSubmit" />
        </div>

        <div v-else-if="tipoMovimentacao === 'Saída'">
          <RegisterMovOut 
            :loading="loading"
            :serverErrors="serverErrors"
            @submitSuccess="handleSuccess"
            @submitError="handleError"
          />
        </div>

        <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
          {{ snackMessage }}
        </v-snackbar>

        <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
          {{ snackMessage }}
        </v-snackbar>
      </div>
    </v-container>
  </div>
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
  name: "RegisterMovementPage",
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
      snackMessage: "",
      tipoMovimentacao: 'Entrada', 
      tiposMovimentacao: ["Entrada", "Vencimento", "Perda", "Saída"],
      serverErrors: {}, 
    };
  },
  mounted() {
    const map = {
      entrada: "Entrada",
      saida: "Saída",
      vencimento: "Vencimento",
      perda: "Perda",
    };
    const raw = this.$route?.query?.tipo || this.$route?.query?.type;
    if (raw) {
      const key = String(raw).toLowerCase();
      if (map[key]) {
        this.tipoMovimentacao = map[key];
      } else if (["Entrada", "Saída", "Perda", "Vencimento"].includes(String(raw))) {
        this.tipoMovimentacao = String(raw);
      }
    }
  },
  methods: {
    async movementSubmit(movimentacaoData) {
      try {
        this.loading = true;
        this.serverErrors = {}; 
        
        const res = await apiMovement.addMovement(movimentacaoData);

        const isError = res?.status === "error" || res?.success === false;

        if (isError) {

          if (res?.errors) {
            this.serverErrors = res.errors;
          }
          
          this.snackMessage =
            res?.message || res?.error || "Erro ao salvar movimentação.";
          this.snackbarError = true;
        } else {
          this.snackMessage = "Movimentação salva com sucesso!";
          this.snackbarSuccess = true;
          setTimeout(() => this.$router.push('/movimentacao'), 2000);
        }
      } catch (e) {
        this.snackMessage =
          e?.message || "Erro inesperado ao salvar movimentação.";
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },

    handleSuccess() {
      this.serverErrors = {}; 
      this.snackMessage = "Movimentação salva com sucesso!";
      this.snackbarSuccess = true;
      setTimeout(() => {
        this.$router.push('/movimentacao');
      }, 2000);
    },

    handleError(message) {
      this.snackMessage = message || "Erro ao salvar movimentação.";
      this.snackbarError = true;
    },

    async loteSubmit(loteData) {
      try {
        const res = await apiLote.addLote(loteData);
        if (res?.status === "error" || res?.success === false) {
          this.snackMessage =
            res?.message || res?.error || "Um erro inesperado aconteceu.";
          this.snackbarError = true;
        } else {
          this.snackMessage = "Lote adicionado com sucesso!";
          this.snackbarSuccess = true;
          setTimeout(() => this.$router.push('/movimentacao'), 2000);
        }
      } catch (e) {
        this.snackMessage = e?.message || "Erro ao adicionar lote.";
        this.snackbarError = true;
      }
    },

    async handleSubmit(MovData) {
      try {
        this.loading = true;
        const res = await apiMov.addMov(MovData);
        if (res?.status === "error" || res?.success === false) {
          this.snackMessage = res?.message || res?.error || "Erro ao salvar.";
          this.snackbarError = true;
        } else {
          this.snackMessage = "Movimentação adicionada com sucesso!";
          this.snackbarSuccess = true;
          setTimeout(() => this.$router.push('/movimentacao'), 2000);
        }
      } catch (e) {
        this.snackMessage = e?.message || "Erro inesperado ao salvar.";
        this.snackbarError = true;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
<style scoped>
.add-mov-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
}

.add-mov-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(74, 144, 164, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 70% 80%, rgba(91, 163, 184, 0.05) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 60px;
  margin-right: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: absolute;
  z-index: 5;
  width: 86%;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  padding-top: 100px;
  margin-top: 60px;
  margin-left: 40px;
  margin-right: 25px;
  padding-left: 40px;
  padding-right: 40px;
  padding-bottom: 40px;
}

/* Estilos dos campos de formulário */
:deep(.v-field--variant-outlined) {
  background-color: #fafafa;
  border-radius: 8px;
}

:deep(.v-field--variant-outlined .v-field__outline) {
  border-color: #e0e0e0;
}

:deep(.v-field--variant-outlined.v-field--focused .v-field__outline) {
  border-color: #1887B4;
  border-width: 2px;
}

:deep(.v-label) {
  color: #424242;
  font-weight: 500;
}

:deep(.v-field--variant-outlined .v-field__input) {
  padding: 12px 16px;
  font-size: 14px;
}

:deep(.v-textarea .v-field__input) {
  padding: 16px;
}

/* Switch personalizado */
:deep(.v-switch) {
  margin-bottom: 8px;
}

:deep(.v-switch .v-selection-control__wrapper) {
  height: auto;
}

:deep(.v-switch .v-label) {
  font-size: 14px;
  color: #424242;
  margin-left: 12px;
}

/* Botões personalizados */
:deep(.v-btn) {
  text-transform: none;
  font-weight: 500;
}

:deep(.v-btn--variant-elevated) {
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
}

:deep(.v-btn--variant-elevated:hover) {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  transform: translateY(-2px);
}

:deep(.v-btn[color="primary"]) {
  background-color: #4caf50 !important;
}

:deep(.v-btn[color="primary"]:hover) {
  background-color: #45a049 !important;
}

:deep(.v-btn[color="grey"]) {
  color: #666 !important;
  border-color: #ddd !important;
}

:deep(.v-btn[color="grey"]:hover) {
  background-color: #f5f5f5 !important;
  border-color: #bbb !important;
}

/* Container responsivo */
.v-container {
  max-width: none !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  position: relative;
  z-index: 2;
}

/* Responsividade */
@media (max-width: 768px) {
  .page-header {
    margin-left: 0;
    margin-right: 0;
    width: 100%;
    border-radius: 0;
  }
  
  .content-card {
    margin-left: 0;
    margin-right: 0;
    border-radius: 0;
    padding: 24px;
  }
}

@media (min-width: 769px) {
  .page-header {
    margin-left: 60px;
    margin-right: 25px;
    border-radius: 8px;
  }
  
  .content-card {
    margin-left: 40px;
    margin-right: 25px;
    border-radius: 8px;
  }
}
</style>
