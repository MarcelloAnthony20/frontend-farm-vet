<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row>
          <v-col cols="12" sm="6" md="3">
            <v-select v-model="type" :items="['Entrada', 'Perda', 'Saída', 'Vencimento']" variant="outlined"
              hide-details></v-select>
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field hide-details></v-text-field>
          </v-col>
          <v-col cols="12" md="3" align-self="center">
            <v-btn class="text-none" color="green" text="Adicionar Movimentação" variant="flat"
              @click="this.$router.push('/movimentacao/adicionar')" block></v-btn>
          </v-col>
          <v-col cols="12">
            <v-pagination v-model="page" active-color="blue" :length="40"></v-pagination>
          </v-col>
        </v-row>
      </v-container>
    </v-col>
  </v-row>
</template>

<script>
export default {
  data() {
    return {
      page: 1,
      type: 'Saída',
    };
  },
}
</script>
