<template>
    <v-form ref="form" validate-on="blur" @submit.prevent="submitForm">
      <!-- Campos compartilhados -->
      <v-row class="mb-2">
        <v-col cols="12" md="4">
          <v-autocomplete
            v-model="items[0].type"
            :items="['Consumo FAMEZ', 'Empréstimo']"
            label="Tipo de saída"
            variant="outlined"
            :rules="requiredRule"
          ></v-autocomplete>
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="items[0].outDate"
            label="Data de Saída"
            variant="outlined"
            type="date"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
        <v-col cols="12" md="4">
          <v-autocomplete
            v-model="items[0].setor"
            :items="setorNames"
            label="Setor"
            variant="outlined"
            :no-data-text="'Nenhum setor encontrado'"
            @change="updateSetorId(items[0])"
            :rules="requiredRule"
          />
        </v-col>
      </v-row>

      <v-row class="mb-2">
        <v-col cols="12" md="4">
          <v-text-field
            v-model="items[0].requester"
            label="Pessoa Requerente"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="items[0].animalName"
            label="Nome do Animal"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="items[0].record"
            label="Ficha Clínica"
            variant="outlined"
            :rules="requiredRule"
          ></v-text-field>
        </v-col>
      </v-row>

      <v-row class="mb-2">
        <v-col cols="12">
          <v-textarea
            class="mb-2"
            v-model="items[0].note"
            :rules="maxLengthRule"
            label="Observação"
            variant="outlined"
          ></v-textarea>
        </v-col>
      </v-row>

      <!-- Bloco de itens -->
      <div v-for="(item, index) in items" :key="index">
        <div v-if="index > 0" class="ma-12"></div>
        <div class="pa-4" style="border:1px solid #eee; border-radius:8px; margin-bottom:16px;">
          <h3 class="text-subtitle-1 font-weight-bold mb-2">Item {{ index + 1 }}</h3>
          <v-row class="mb-2">
            <v-col cols="12" md="6">
              <v-autocomplete
                v-model="item.name"
                :items="itemNames"
                label="Nome do Item"
                variant="outlined"
                :no-data-text="'Nenhum item encontrado'"
                @update:search="fetchItems"
                @blur="updateBatch(item)"
                :rules="requiredRule"
              ></v-autocomplete>
            </v-col>
            <v-col cols="12" md="3">
              <v-text-field
                v-model="item.quantity"
                :rules="[...requiredRule, ...numberRule, outOfStockRule(item.quantity, item.quantityLimit)]"
                label="Quantidade"
                variant="outlined"
                @blur="updateBatch(item)"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="3">
              <v-text-field
                v-model="item.request"
                label="Requerimento"
                variant="outlined"
                :rules="requiredRule"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-textarea
                class="custom-batch"
                v-model="item.batch"
                label="Número do Lote"
                variant="outlined"
                rows="1"
                auto-grow
                readonly
              ></v-textarea>
            </v-col>
          </v-row>
          <v-row class="mt-4">
            <v-col cols="12" class="d-flex justify-end">
              <v-btn icon @click="removeMov(index)" v-if="items.length > 1">
                <v-icon color="red">mdi-delete</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </div>

      <!-- Botões -->
      <v-row justify="space-between">
        <v-col cols="12" md="3" sm="4">
          <CancelBtn url="/movimentacao" />
        </v-col>
        <v-col cols="12" md="3" sm="4">
          <v-btn @click="addMov" color="green" block>
            <v-icon icon="mdi-plus-circle" start></v-icon>
            Adicionar
          </v-btn>
        </v-col>
        <v-col cols="12" md="3" sm="4">
          <v-btn
            class="pa-2"
            color="blue"
            type="submit"
            :loading="loading"
            :disabled="loading"
            block
          >
            Salvar
          </v-btn>
        </v-col>
      </v-row>
    </v-form>
  </template>

  <script>
  import apiItem from '@/services/apiItem';
  import apiMovement from '@/services/apiMovement';
  import apiLote from '@/services/apiLote';
  import apiSector from '@/services/apiSector';
  import CancelBtn from '../CancelBtn.vue';

  export default {
    data() {
      return {
        loading: false,
        itemList: [],
        itemNames: [],
        head: {},
        items: [
          {
            batch: '',
            itemId: 0,
            name: '',
            note: '',
            quantity: '',
            quantityLimit: '',
            request: '',
            record: '',
            requester: '',
            setor: '',
            setorId: '', // Ensure this is initialized
            type: 'Consumo FAMEZ',
            animalName: '',
            outDate: '',
          }
        ],
        setorList: [],
        setorNames: [],
        maxLengthRule: [
          v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres',
        ],
        numberRule: [
          v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
          v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
        ],
        requiredRule: [
          v => !!v || 'Este campo é obrigatório',
        ]
      };
    },

    watch: {
      // Watch for changes in items[0].setor and update setorId accordingly
      'items[0].setor': {
        handler(newVal) {
          this.updateSetorId(this.items[0]);
        },
        immediate: true, // Run the handler immediately when the component is mounted
      },
    },

    methods: {
      outOfStockRule(quantity, limit) {
        // Ensure both are treated as numbers for comparison
        const numericQuantity = Number(quantity);
        const numericLimit = Number(limit);

        // If limit is 0 (no stock) or quantity is greater than limit
        return () => numericQuantity > 0 && numericQuantity <= numericLimit || `Não há a quantidade informada em estoque (${numericLimit} disponíveis)`;
      },
      addMov() {
        const firstItem = this.items[0] || {};
        const newItem = {
          batch: '',
          itemId: 0,
          name: '',
          note: firstItem.note || '',
          quantity: '',
          quantityLimit: '',
          request: firstItem.request || '',
          record: firstItem.record || '',
          requester: firstItem.requester || '',
          setor: firstItem.setor || '',
          setorId: firstItem.setorId || '',
          type: firstItem.type || 'Consumo FAMEZ',
          animalName: firstItem.animalName || '',
          outDate: firstItem.outDate || '',
        };
        this.items.push(newItem);
        this.head = { ...newItem };
        this.fetchItems(); // <-- Adicione esta linha
      },

      async fetchBatch(id, quantity) {
        if (id !== 0) {
          const res = await apiLote.calcBatch(id, quantity);
          if (res.length > 0) {
            const totalAvailable = res.reduce((sum, batch) => sum + batch.quantidade_debitada, 0);
            return [
              totalAvailable,
              res.map(item =>
                `${item.numero_lote} (${item.quantidade_debitada} ${item.quantidade_debitada === 1 ? 'unidade' : 'unidades'})`
              ).join(', ')
            ];
          }
        }
        return ['', ''];
      },

      fetchItems(query) {
        apiItem.getSearchItems(query).then(res => {
          this.itemList = res.map(item => ({ id: item.id, name: item.nome }));
          this.itemNames = res.map(item => item.nome);
        });
      },

      fetchSetores() {
        apiSector.getSectors().then(res => {
          this.setorList = res.map(setor => ({ id: setor.codigo, name: setor.nome }));
          this.setorNames = res.map(setor => setor.nome);
          // After fetching setores, ensure the initial setorId is set if setor is already defined
          if (this.items[0].setor) {
            this.updateSetorId(this.items[0]);
          }
        });
      },

      async submitForm() {
        this.loading = true;
        const isValid = await this.$refs.form.validate();
        if (!isValid.valid) { // Access the 'valid' property of the validation result
          this.loading = false;
          return;
        }

        // Ensure setorId is up-to-date right before submitting
        this.updateSetorId(this.items[0]);

        const head = this.items[0] || {};
        const payload = {
          data: head.outDate,
          tipo_movimentacao: 'saida',
          subtipo_movimentacao: 'saida_item',
          observacao: head.note,
          nome_animal: head.animalName,
          setor: head.setorId, // This is the crucial part that needs to be correctly populated
          requerimento: head.request,
          lote: this.items.map(i => ({
            quantidade: i.quantity,
            item_id: i.itemId
          })),
          ficha_clinica: head.record,
          requerente: head.requester,
        };

        try {
          const res = await apiMovement.addMovement(payload);
          if (res.status === 'success') {
            this.$root.$emit('show-snackbar', { message: 'Saídas registradas com sucesso!', color: 'green' });
            this.$router.go();
          } else {
            throw new Error(res.message || 'Erro ao registrar Saídas');
          }
        } catch (e) {
          this.$root.$emit('show-snackbar', { message: e.message, color: 'red' });
        } finally {
          this.loading = false;
        }
      },

      async updateBatch(item) {
        if (item.name && item.quantity) {
          item.itemId = this.itemList.find(i => i.name === item.name)?.id || 0;
          const [limit, batchNumber] = await this.fetchBatch(item.itemId, item.quantity);
          item.batch = batchNumber || 'Não há lotes ativos do item';
          item.quantityLimit = limit;
        }
      },

      updateSetorId(item) {
        const setorObj = this.setorList.find(s => s.name === item.setor);
        item.setorId = setorObj ? setorObj.id : '';
      },

      removeMov(index) {
        if (this.items.length > 1) {
          this.items.splice(index, 1);
        }
      },
    },

    mounted() {
      this.fetchItems();
      this.fetchSetores();
    }
  };
  </script>