<template>
  <v-row>
    <v-col cols="12">
      <div class="text-h6 mb-4">
        Dados do item <strong>{{ item.nome }}</strong>
      </div>

      <v-progress-circular
        v-if="loading"
        color="primary"
        indeterminate
        class="my-4"
      />

      <div v-else>
        <v-row>
          <v-col cols="12" md="6">
            <div><strong>Código:</strong> {{ item.id }}</div>
            <div><strong>CATMAT:</strong> {{ item.codigo_catmat }}</div>
            <div><strong>Unidade:</strong> {{ item.unidade }}</div>
            <div><strong>Grupo:</strong> {{ item.tipo_item }}</div>

            <v-switch
              :model-value="item.is_controlado"
              label="Remédio controlado"
              class="mt-4"
              color="#0B4D66"
              :readonly="true"
            />
            <v-switch
              :model-value="item.is_ativo"
              label="Desativar Item"
              color="#0B4D66"
              :readonly="true"
            />
          </v-col>

          <v-col cols="12" md="6">
            <div><strong>Descrição Completa:</strong></div>
            <p>{{ item.descricao_completa }}</p>

            <div><strong>Descrição Complementar:</strong></div>
            <p>{{ item.descricao_complementar }}</p>

            <div><strong>Legislação/Regulamentação:</strong></div>
            <p>{{ item.legislacao }}</p>

            <div><strong>Observação:</strong></div>
            <p>{{ item.observacao }}</p>
          </v-col>
        </v-row>
      </div>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'ItemViewer',
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      loading: false
    };
  },

};
</script>

<style scoped>
.text-h6 {
  font-weight: 600;
  font-size: 18px;
}
</style>
