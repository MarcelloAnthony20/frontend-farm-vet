<template>
  <v-dialog v-model="dialog" max-width="400" persistent>
    <template v-slot:activator="{ props: activatorProps }">
      <v-btn color="grey" block v-bind="activatorProps">
        Cancelar
      </v-btn>
    </template>

    <v-card text="As alteração feitas até esse ponto não serão salvas."
      title="Tem certeza que deseja cancelar?">
      <template v-slot:actions>
        <v-btn @click="dialog = false">
          NÃO, VOLTAR
        </v-btn>

        <v-spacer></v-spacer>

        <v-btn @click="cancel">
          SIM, CANCELAR
        </v-btn>
      </template>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    url: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
    }
  },
  methods: {
    cancel() {
      this.$router.push(this.url);
    }
  }
}
</script>
