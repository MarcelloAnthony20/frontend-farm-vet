<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-select class="mb-2 mt-8" v-model="typeInput" :items="typeInputOptions"
      :rules="[...requiredRule]" label="Tipo de Entrada" variant="outlined">
    </v-select>

    <v-autocomplete class="mb-2 mt-8" v-model="supplier.name" :items="supplierNames"
      :rules="[...requiredRule, ...maxLengthRule]" label="Fornecedor" variant="outlined"
      :no-data-text="'Nenhum fornecedor encontrado'"
      @update:search="updateFornecedorId(supplier.name)">
    </v-autocomplete>

    <v-text-field class="mb-2" v-model="purchase" :rules="[...requiredRule, ...maxLengthRule]" label="Via de Compra"
      variant="outlined"></v-text-field>

    <v-text-field class="mb-2" v-model="documentOrigin" :rules="[...requiredRule, ...maxLengthRule]"
      label="Documento de Origem" variant="outlined"></v-text-field>

    <!-- Lotes Dinâmicos -->
    <div v-for="(lote, index) in lotes" :key="index" class="mt-4 mb-4 pa-4" style="border: 1px solid #ccc; border-radius: 8px;">
      <h4>Lote {{ index + 1 }}</h4>

            <v-autocomplete
              v-model="item.name"
              :items="itemNames"
              label="Nome do Item"
              variant="outlined"
              :no-data-text="'Nenhum item encontrado'"
              @update:search="fetchItems"
              @blur="updateBatch(item)"
              :rules="requiredRule"
            />

      <v-text-field class="mb-2" v-model="lote.numero_lote" :rules="[...requiredRule]" label="Número do Lote"
        variant="outlined"></v-text-field>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.data_vencimento" :rules="[...requiredRule, ...futureDateRule]"
            label="Data de Vencimento" variant="outlined" type="date"></v-text-field>
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.data_de_recebimento" :rules="[...requiredRule, ...receiptDateRule(lote)]"
            label="Data de Recebimento" variant="outlined" type="date"></v-text-field>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.quantidade" :rules="[...requiredRule, ...numberRule]" label="Quantidade"
            variant="outlined"></v-text-field>
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.valor_total" :rules="[...requiredRule, ...priceRule]" label="Valor Total"
            variant="outlined" prefix="R$"></v-text-field>
        </v-col>
      </v-row>

      <v-text-field
        disabled
        class="mb-2"
        v-model="lote.valor_unitario"
        label="Valor Unitário"
        variant="outlined"
        prefix="R$"
      />

      <v-btn color="red" variant="outlined" @click="removeLote(index)" class="mt-2" v-if="lotes.length > 1">
        Remover Lote
      </v-btn>
    </div>

    <v-btn color="secondary" variant="outlined" @click="addLote">
      Adicionar Lote
    </v-btn>

    <v-row justify="space-between" class="mt-6">
      <v-col cols="12" md="2" sm="3">
        <v-btn color="grey" @click="cancel" block>
          Cancelar
        </v-btn>
      </v-col>
      <v-col cols="12" md="2" sm="3">
        <v-btn color="primary" type="submit" :loading="loading" block>
          Salvar
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import apiItem from '@/services/apiItem';
import apiSupplier from '@/services/apiSupplier';

export default {
  data() {
    return {
      typeInput: '',
      typeInputOptions: ['Compra', 'Empréstimo', 'Devolução'],
      typeInputMap: {
        'Compra': 'Compra',
        'Empréstimo': 'Emprestimo',
        'Devolução': 'Devolucao',
      },

      supplier: {
        name: '',
        supplierId: 0
      },
      supplierNames: [],
      supplierList: [],

      itemNames: [],
      itemList: [],

      purchase: '',
      documentOrigin: '',
      lotes: [
        {
          itemName: '',
          itemId: null,
          numero_lote: '',
          data_vencimento: '',
          data_de_recebimento: '',
          quantidade: '',
          valor_total: '',
          valor_unitario: ''
        }
      ],

      priceRule: [
        v => /^(\d+([.,]\d{0,2})?)?$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => (v ? v.replace(',', '.').length <= 12 : true) || 'O máximo permitido são 9 dígitos',
      ],
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      requiredRule: [v => !!v || 'Este campo é obrigatório'],
      maxLengthRule: [v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres'],
      futureDateRule: [v => {
        const parts = v.split(' ')[0].split('-');

        const inputDateForComparison = new Date(
          parseInt(parts[0]),
          parseInt(parts[1]) - 1,
          parseInt(parts[2])
        );
        inputDateForComparison.setHours(0, 0, 0, 0);

        const todayForComparison = new Date();
        todayForComparison.setHours(0, 0, 0, 0);

        return inputDateForComparison >= todayForComparison || 'A data deve ser futura';
      }],

      loading: false
    };
  },

  watch: {
    lotes: {
      deep: true,
      handler(newLotes) {
        newLotes.forEach(lote => {
          const q = parseFloat(lote.quantidade);
          const total = parseFloat(lote.valor_total);
          if (!isNaN(q) && !isNaN(total) && q > 0) {
            lote.valor_unitario = (total / q).toFixed(2);
          } else {
            lote.valor_unitario = '';
          }
        });
      }
    }
  },

  methods: {
    fetchItems(query) {
      apiItem.getSearchItems(query).then(res => {
        this.itemList = res.map(item => ({ id: item.id, name: item.nome }));
        this.itemNames = res.map(item => item.nome);
        this.lotes.forEach(lote => {
          const match = this.itemList.find(i => i.name === lote.itemName);
          if (match) lote.itemId = match.id;
        });
      });

      apiSupplier.getSupplier().then(res => {
        this.supplierList = res.map(s => ({ id: s.fornecedor_id, name: s.nome }));
        this.supplierNames = res.map(s => s.nome);
      });
    },

    updateFornecedorId(name) {
      const selected = this.supplierList.find(s => s.name === name);
      if (selected) this.supplier.supplierId = selected.id;
    },

    addLote() {
      this.lotes.push({
        itemName: '',
        itemId: null,
        numero_lote: '',
        data_vencimento: '',
        data_de_recebimento: '',
        quantidade: '',
        valor_total: '',
        valor_unitario: ''
      });
    },

    async updateBatch(item) {
      if (item.name && item.quantity) {
        item.itemId = this.itemList.find(i => i.name === item.name)?.id || 0;
        const [limit, batchNumber] = await this.fetchBatch(item.itemId, item.quantity);
        item.batch = batchNumber || 'Não há lotes ativos do item';
        item.quantityLimit = limit;
      }
    },

    removeLote(index) {
      this.lotes.splice(index, 1);
    },

    receiptDateRule(lote) {
      return [
        v => new Date(v) < new Date(lote.data_vencimento) || 'Data de recebimento deve ser anterior à de vencimento'
      ];
    },

    cancel() {
      this.$router.push('/movimentacao');
    },

    async submitForm() {
      const backendTypeInput = this.typeInputMap[this.typeInput];
      const { valid } = await this.$refs.form.validate();

      if (!valid) return;

      this.loading = true;

      const payload = {
        tipo_movimentacao: 'entrada',
        subtipo_movimentacao: backendTypeInput.toLowerCase(),
        data: this.lotes[0].data_de_recebimento,
        fornecedor_id: this.supplier.supplierId,
        via_compra: this.purchase,
        documento_origem: this.documentOrigin,
        lote: this.lotes.map(lote => ({
          item_id: this.itemList.find(i => i.name === lote.itemName)?.id || null,
          numero_lote: lote.numero_lote,
          data_vencimento: lote.data_vencimento,
          data_de_recebimento: lote.data_de_recebimento,
          quantidade: parseInt(lote.quantidade),
          valor_unitario: parseFloat(lote.valor_unitario),
          valor_total: parseFloat(lote.valor_total),
          is_ativo: true
        }))
      };

      console.log('Payload final:', payload);
      this.$emit('submitForm', payload);
    }
  },

  mounted() {
    this.fetchItems();
  }
};
</script>
<template>
  <v-form ref="form" @submit.prevent="submitForm">
    <v-select class="mb-2 mt-8" v-model="typeInput" :items="typeInputOptions"
      :rules="[...requiredRule]" label="Tipo de Entrada" variant="outlined">
    </v-select>

    <v-autocomplete class="mb-2 mt-8" v-model="supplier.name" :items="supplierNames"
      :rules="[...requiredRule, ...maxLengthRule]" label="Fornecedor" variant="outlined"
      :no-data-text="'Nenhum fornecedor encontrado'"
      @update:search="updateFornecedorId(supplier.name)">
    </v-autocomplete>

    <v-text-field class="mb-2" v-model="purchase" :rules="[...requiredRule, ...maxLengthRule]" label="Via de Compra"
      variant="outlined"></v-text-field>

    <v-text-field class="mb-2" v-model="documentOrigin" :rules="[...requiredRule, ...maxLengthRule]"
      label="Documento de Origem" variant="outlined"></v-text-field>

    <!-- Lotes Dinâmicos -->
    <div v-for="(lote, index) in lotes" :key="index" class="mt-4 mb-4 pa-4" style="border: 1px solid #ccc; border-radius: 8px;">
      <h4>Lote {{ index + 1 }}</h4>

            <v-autocomplete
              v-model="item.name"
              :items="itemNames"
              label="Nome do Item"
              variant="outlined"
              :no-data-text="'Nenhum item encontrado'"
              @update:search="fetchItems"
              @blur="updateBatch(item)"
              :rules="requiredRule"
            />

      <v-text-field class="mb-2" v-model="lote.numero_lote" :rules="[...requiredRule]" label="Número do Lote"
        variant="outlined"></v-text-field>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.data_vencimento" :rules="[...requiredRule, ...futureDateRule]"
            label="Data de Vencimento" variant="outlined" type="date"></v-text-field>
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.data_de_recebimento" :rules="[...requiredRule, ...receiptDateRule(lote)]"
            label="Data de Recebimento" variant="outlined" type="date"></v-text-field>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.quantidade" :rules="[...requiredRule, ...numberRule]" label="Quantidade"
            variant="outlined"></v-text-field>
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field class="mb-2" v-model="lote.valor_total" :rules="[...requiredRule, ...priceRule]" label="Valor Total"
            variant="outlined" prefix="R$"></v-text-field>
        </v-col>
      </v-row>

      <v-text-field
        disabled
        class="mb-2"
        v-model="lote.valor_unitario"
        label="Valor Unitário"
        variant="outlined"
        prefix="R$"
      />

      <v-btn color="red" variant="outlined" @click="removeLote(index)" class="mt-2" v-if="lotes.length > 1">
        Remover Lote
      </v-btn>
    </div>

    <v-btn color="secondary" variant="outlined" @click="addLote">
      Adicionar Lote
    </v-btn>

    <v-row justify="space-between" class="mt-6">
      <v-col cols="12" md="2" sm="3">
        <v-btn color="grey" @click="cancel" block>
          Cancelar
        </v-btn>
      </v-col>
      <v-col cols="12" md="2" sm="3">
        <v-btn color="primary" type="submit" :loading="loading" block>
          Salvar
        </v-btn>
      </v-col>
    </v-row>
  </v-form>
</template>

<script>
import apiItem from '@/services/apiItem';
import apiSupplier from '@/services/apiSupplier';

export default {
  data() {
    return {
      typeInput: '',
      typeInputOptions: ['Compra', 'Empréstimo', 'Devolução'],
      typeInputMap: {
        'Compra': 'Compra',
        'Empréstimo': 'Emprestimo',
        'Devolução': 'Devolucao',
      },

      supplier: {
        name: '',
        supplierId: 0
      },
      supplierNames: [],
      supplierList: [],

      itemNames: [],
      itemList: [],

      purchase: '',
      documentOrigin: '',
      lotes: [
        {
          itemName: '',
          itemId: null,
          numero_lote: '',
          data_vencimento: '',
          data_de_recebimento: '',
          quantidade: '',
          valor_total: '',
          valor_unitario: ''
        }
      ],

      priceRule: [
        v => /^(\d+([.,]\d{0,2})?)?$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => (v ? v.replace(',', '.').length <= 12 : true) || 'O máximo permitido são 9 dígitos',
      ],
      numberRule: [
        v => /^\d+$/.test(v) || 'Este campo deve conter apenas dígitos',
        v => v.toString().length <= 9 || 'O máximo permitido são 9 dígitos',
      ],
      requiredRule: [v => !!v || 'Este campo é obrigatório'],
      maxLengthRule: [v => (v.length <= 255) || 'O tamanho máximo é 255 caracteres'],
      futureDateRule: [v => {
        const parts = v.split(' ')[0].split('-');

        const inputDateForComparison = new Date(
          parseInt(parts[0]),
          parseInt(parts[1]) - 1,
          parseInt(parts[2])
        );
        inputDateForComparison.setHours(0, 0, 0, 0);

        const todayForComparison = new Date();
        todayForComparison.setHours(0, 0, 0, 0);

        return inputDateForComparison >= todayForComparison || 'A data deve ser futura';
      }],

      loading: false
    };
  },

  watch: {
    lotes: {
      deep: true,
      handler(newLotes) {
        newLotes.forEach(lote => {
          const q = parseFloat(lote.quantidade);
          const total = parseFloat(lote.valor_total);
          if (!isNaN(q) && !isNaN(total) && q > 0) {
            lote.valor_unitario = (total / q).toFixed(2);
          } else {
            lote.valor_unitario = '';
          }
        });
      }
    }
  },

  methods: {
    fetchItems(query) {
      apiItem.getSearchItems(query).then(res => {
        this.itemList = res.map(item => ({ id: item.id, name: item.nome }));
        this.itemNames = res.map(item => item.nome);
        this.lotes.forEach(lote => {
          const match = this.itemList.find(i => i.name === lote.itemName);
          if (match) lote.itemId = match.id;
        });
      });

      apiSupplier.getSupplier().then(res => {
        this.supplierList = res.map(s => ({ id: s.fornecedor_id, name: s.nome }));
        this.supplierNames = res.map(s => s.nome);
      });
    },

    updateFornecedorId(name) {
      const selected = this.supplierList.find(s => s.name === name);
      if (selected) this.supplier.supplierId = selected.id;
    },

    addLote() {
      this.lotes.push({
        itemName: '',
        itemId: null,
        numero_lote: '',
        data_vencimento: '',
        data_de_recebimento: '',
        quantidade: '',
        valor_total: '',
        valor_unitario: ''
      });
    },

    async updateBatch(item) {
      if (item.name && item.quantity) {
        item.itemId = this.itemList.find(i => i.name === item.name)?.id || 0;
        const [limit, batchNumber] = await this.fetchBatch(item.itemId, item.quantity);
        item.batch = batchNumber || 'Não há lotes ativos do item';
        item.quantityLimit = limit;
      }
    },

    removeLote(index) {
      this.lotes.splice(index, 1);
    },

    receiptDateRule(lote) {
      return [
        v => new Date(v) < new Date(lote.data_vencimento) || 'Data de recebimento deve ser anterior à de vencimento'
      ];
    },

    cancel() {
      this.$router.push('/movimentacao');
    },

    async submitForm() {
      const backendTypeInput = this.typeInputMap[this.typeInput];
      const { valid } = await this.$refs.form.validate();

      if (!valid) return;

      this.loading = true;

      const payload = {
        tipo_movimentacao: 'entrada',
        subtipo_movimentacao: backendTypeInput.toLowerCase(),
        data: this.lotes[0].data_de_recebimento,
        fornecedor_id: this.supplier.supplierId,
        via_compra: this.purchase,
        documento_origem: this.documentOrigin,
        lote: this.lotes.map(lote => ({
          item_id: this.itemList.find(i => i.name === lote.itemName)?.id || null,
          numero_lote: lote.numero_lote,
          data_vencimento: lote.data_vencimento,
          data_de_recebimento: lote.data_de_recebimento,
          quantidade: parseInt(lote.quantidade),
          valor_unitario: parseFloat(lote.valor_unitario),
          valor_total: parseFloat(lote.valor_total),
          is_ativo: true
        }))
      };

      console.log('Payload final:', payload);
      this.$emit('submitForm', payload);
    }
  },

  mounted() {
    this.fetchItems();
  }
};
</script>
