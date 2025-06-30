<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1>Relatórios</h1>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" sm="6" md="3">
        <v-btn color="primary" block @click="this.$router.push('/relatorios/estoque')">
          Posição de Estoque
        </v-btn>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-btn color="secondary" block @click="this.$router.push('/relatorios/entrada')">
          Movimentação de Entrada 
        </v-btn>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-btn color="success" block @click="this.$router.push('/relatorios/saida')">
          Movimentações de Saída
        </v-btn>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-btn color="error" block @click="this.$router.push('/relatorios/consumo')">
          Relatorio de Consumo
        </v-btn>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'RelatoriosIndex'
}
</script>
