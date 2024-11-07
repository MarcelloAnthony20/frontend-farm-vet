<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-card>
      <template v-slot:title>{{ item.nome }}</template>
      <template v-slot:text>
        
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
import apiItem from '@/services/apiItem';

export default {
  props: {
    movement: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialog: false,
      item: {}
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return '';
      const [year, month, day] = dateString.split("-");
      return `${day}/${month}/${year}`;
    },

    async open() {
      this.dialog = true;
      this.item = await apiItem.GetItemById(this.movement.item_id);
      console.log(this.item);
    }
  },
}
</script>
