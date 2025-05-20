<template>
    <v-form ref="form" @submit.prevent="submitForm" validate-on="blur">
      <div
        v-for="(item, idx) in items"
        :key="idx"
        class="pa-4 mb-4"
        style="border: 1px solid #eee; border-radius: 8px;"
      >
        <div class="d-flex justify-space-between align-center mb-2">
          <div class="text-subtitle-1">Item {{ idx + 1 }}</div>
          <v-btn icon small color="red" @click="removeItem(idx)" v-if="items.length > 1">
            <v-icon>mdi-minus-circle</v-icon>
          </v-btn>
        </div>
  
        <!-- Nome do Item -->
        <v-autocomplete
          class="mb-3"
          v-model="item.name"
          :items="itemNames"
          :rules="[...requiredRule]"
          label="Nome do Item"
          outlined
          :no-data-text="'Nenhum item encontrado'"
          @update:search="fetchItems"
          @change="onItemChange(item)"
        />
  
        <v-row>
          <!-- Quantidade -->
          <v-col cols="12" md="4">
            <v-text-field
              v-model="item.quantity"
              :rules="[...requiredRule, ...numberRule]"
              label="Quantidade"
              outlined
              type="number"
              @input="onQuantityOrItemChange(item)"
            />
          </v-col>
  
          <!-- Lote -->
          <v-col cols="12" md="6">
            <v-autocomplete
              v-model="item.loteNumber"
              :items="item.loteOptionsDisplay"
              :rules="[...requiredRule]"
              label="Número de Lote"
              outlined
              :no-data-text="'Nenhum lote encontrado'"
              @change="onLoteChange(item)"
            />
          </v-col>
  
          <!-- Data da Perda -->
          <v-col cols="12" md="4">
            <v-text-field
              v-model="lossDate"
              :rules="[...requiredRule]"
              label="Data da Perda"
              outlined
              type="date"
            />
          </v-col>
        </v-row>
      </div>
  
      <!-- Botão para adicionar mais itens -->
      <v-btn color="green" class="mb-4" @click="addItem">
        <v-icon left>mdi-plus-circle</v-icon>
        Adicionar Item de Perda
      </v-btn>
  
      <!-- Observação única -->
      <v-textarea
        class="mb-4"
        v-model="observation"
        label="Observação"
        outlined
      />
  
      <v-row justify="space-between">
        <v-col cols="12" md="3">
          <v-btn color="grey" @click="cancel" block>Cancelar</v-btn>
        </v-col>
        <v-col cols="12" md="3">
          <v-btn color="primary" type="submit" :loading="loading" block>Salvar</v-btn>
        </v-col>
      </v-row>
    </v-form>
  </template>
  
  <script>
  import apiItem from '@/services/apiItem';
  import apiLote from '@/services/apiLote';
  import apiMovement from '@/services/apiMovement';
  
  export default {
    name: 'RegisterMovLoss',
    data() {
      return {
        items: [
          {
            itemId: null,
            name: '',
            quantity: null,
            
          }
        ],
        itemNames: [],
        itemList: [],
        lossDate: '',
        observation: '',
        numberRule: [
          v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
          v => (v + '').length <= 9 || 'O máximo permitido são 9 dígitos'
        ],
        requiredRule: [v => !!v || 'Este campo é obrigatório'],
        loading: false
      };
    },
    methods: {
      addItem() {
        this.items.push({
          itemId: null,
          name: '',
          quantity: null,
          loteId: null,
          loteNumber: '',
          loteOptions: [],
          loteOptionsDisplay: []
        });
      },
      removeItem(idx) {
        this.items.splice(idx, 1);
      },
      fetchItems(query) {
        apiItem.getSearchItems(query).then(res => {
          this.itemList = res.map(i => ({ id: i.id, name: i.nome }));
          this.itemNames = this.itemList.map(i => i.name);

          this.items.forEach(item => {
        const sel = this.itemList.find(i => i.name === item.name);
        if (sel) {
          item.itemId = sel.id;
          this.loadLotes(item);
        }
          });
        });
      },
      onItemChange(item) {
        const sel = this.itemList.find(i => i.name === item.name);
        item.itemId = sel ? sel.id : null;
        console.log('Item selecionado:', item.name, item.itemId);
        this.loadLotes(item);
      },
      onQuantityOrItemChange(item) {
        if (item.itemId && item.quantity) {
          this.loadLotes(item);
        }
      },
      loadLotes(item) {
        console.log('Carregando lotes para o item:', item.name, item.itemId);
        apiLote.getLotesByItemId(item.itemId).then(res => {
          item.loteOptions = res.data.map(l => ({
        lote_id: l.id,
        numero_lote: l.numero_lote
          }));
          item.loteOptionsDisplay = item.loteOptions.map(l => l.numero_lote);
          console.log('Lotes carregados para o item:', item.name, item.loteOptions, item.loteOptionsDisplay);
        });
      },
      onLoteChange(item) {
        const sel = item.loteOptions.find(l => l.numero_lote === item.loteNumber);
        item.loteId = sel ? sel.lote_id : null;
      },
      cancel() {
        this.$router.push('/movimentacao');
      },
      async submitForm() {
        const { valid } = await this.$refs.form.validate();
        if (!valid) return;

        this.loading = true;
        const payload = {
          data: this.lossDate,
          tipo_movimentacao: 'saida',
          subtipo_movimentacao: 'perda',
          observacao: this.observation,
          lote: this.items.map(i => ({
            lote_id: i.loteOptions.find(l => l.numero_lote === i.loteNumber)?.lote_id || i.loteId,
            quantidade: i.quantity,
            item_id: i.itemId
          }))
        };

        try {
                const res = await apiMovement.addMovement(payload);
                if (res.status === 'success') {
                  this.$root.$emit('show-snackbar', { message: 'Perdas registradas com sucesso!', color: 'green' });
                  setTimeout(() => this.$router.go(), 1500);
                } else {
                  throw new Error(res.message || 'Erro ao registrar perdas');
                }
              } catch (e) {
                this.$root.$emit('show-snackbar', { message: e.message, color: 'red' });
              } finally {
                this.loading = false;
              }
            }
          },
          mounted() {
            this.fetchItems('');
          }
        };

  
        
  </script>
  