<template>
  <v-btn color="primary" @click="save" block>
    Salvar
  </v-btn>
</template>

<script>
export default {
  methods: {
    save() {
      this.$emit('save');
    }
  }
};
</script>