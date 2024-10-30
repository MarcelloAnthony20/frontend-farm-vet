<template>
  <v-dialog v-model="dialog" max-width="400">
    <template v-slot:activator="{ props: activatorProps }">
      <v-btn icon="mdi-help" size="x-small" variant="text" v-bind="activatorProps"></v-btn>
    </template>

    <v-card>
      <template v-slot:title>Instruções de uso</template>
      <template v-slot:text>
        Formulário de Saída
        <ul class="pl-6">
          <li>O campo de <strong>Número de Lote</strong> não é exibido em outro lugar. Faça a reserva dos itens no estoque antes de salvar.</li>
          <li>Ao adicionar outro item na saída, não repetir o nome do item.</li>
        </ul>
        </template>
      <template v-slot:actions>
        <v-spacer></v-spacer>
        <v-btn @click="dialog = false">
          OK
        </v-btn>
      </template>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  data() {
    return {
      dialog: false,
    }
  },
}
</script>
