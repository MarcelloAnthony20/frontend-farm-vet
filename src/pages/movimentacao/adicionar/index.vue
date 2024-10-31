<template>
    <v-row justify="center">
      <v-col cols="12" sm="10">
        <h1>Registrar Movimentação</h1>
        <h4>Preencha todos os campos abaixo conforme necessário para registrar uma movimentação no sistema.</h4>
  
  
        <v-container>
          <!-- Dropdown para selecionar tipo de movimentação -->
          <v-select v-model="tipoMovimentacao" :items="tiposMovimentacao" label="Selecione o tipo de movimentação"
            outlined></v-select>
  
          <!-- Renderiza o formulário correto com base na seleção -->
          <div v-if="tipoMovimentacao === 'Entrada'">
            <RegisterMovIn @submitForm="handleSubmit" />
          </div>
          <div v-else-if="tipoMovimentacao === 'Vencimento'">
            <RegisterMovDue />
          </div>
          <div v-else-if="tipoMovimentacao === 'Perda'">
            <RegisterMovLoss @submitForm="handleSubmit" />
          </div>
          <div v-else-if="tipoMovimentacao === 'Saida'">
            <FormSaida />
          </div>
        </v-container>
  
        <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
          {{ snackMessage }}
        </v-snackbar>
        <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
          {{ snackMessage }}
        </v-snackbar>
  
      </v-col>
  
    </v-row>
  </template>
  
  <script>
  //import RegisterMovIn from "@/components/forms/RegisterMovIn.vue";
 // import RegisterMovLoss from "@/components/forms/RegisterMovLoss.vue";
  import apiItem from "@/services/apiItem";
  import apiLote from "@/services/apiLote";
  import apiMov from "@/services/apiMov";
  
  
  export default {
    components: {
      //RegisterMovIn,
    },
  
    data() {
      return {
        loading: false,
        snackbarError: false,
        snackbarSuccess: false,
        snackMessage: '',
        tipoMovimentacao: null, // Dropdown selection
        tiposMovimentacao: ["Entrada", "Vencimento", "Perda", "Saída"], // Dropdown options
      };
    },
  
    methods: {
      async handleSubmit(LoteData) {
        this.loading = true;
        apiLote.addLote(LoteData)
          .then(res => {
            if (res.status == 'error') {
              this.snackMessage = res.message;
              this.snackbarError = true;
            }
            else {
              this.snackMessage = 'Lote adicionado com sucesso!';
              this.snackbarSuccess = true;
            }
            this.loading = false;
          });
  
      },
      async handleSubmit(PerdaData) {
        this.loading = true;
        apiMov.addPerda(PerdaData)
          .then(res => {
            if (res.status == 'error') {
              this.snackMessage = res.message;
              this.snackbarError = true;
            }
            else {
              this.snackMessage = 'Perda adicionado com sucesso!';
              this.snackbarSuccess = true;
              setTimeout(() => {
                this.$router.go();
              }, 2000); 
              
            }
            this.loading = false;
          });
  
      }
    }
  };
  </script>