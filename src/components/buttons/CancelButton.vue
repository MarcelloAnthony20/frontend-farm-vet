<template>
  <v-btn color="grey" @click="cancel" block>
    Cancelar
  </v-btn>
</template>

<script>
export default {
  methods: {
    cancel() {
      this.$emit('cancel');
    }
  }
};
</script>