<!-- eslint-disable vue/no-mutating-props -->
<template>
  <v-dialog v-model="show" max-width="500">
    <v-card title="Cadastrar Fornecedor">
      <v-form ref="form" @submit.prevent="submitForm">
        <v-card-text class="pt-0">
          <v-text-field class="mb-2" v-model="newSector.name" label="Nome do Fornecedor" variant="outlined"
            :rules="requiredRule" required></v-text-field>
          <v-text-field class="mb-2" v-model="newSector.sigla" label="Sigla" variant="outlined" :rules="phoneRule"
            @input="formatPhone" required></v-text-field>
          <v-text-field class="mb-2" v-model="newSupplier.email" label="E-mail" variant="outlined" :rules="emailRule"
            required></v-text-field>
          <v-text-field v-model="newSupplier.cnpj" label="CNPJ" maxlength="18" variant="outlined"
            :rules="[...requiredRule, ...cnpjRule]" @input="formatCNPJ" required></v-text-field>
        </v-card-text>

        <v-card-actions class="pb-4 pt-0 px-4">
          <v-row justify="space-between">
            <v-col cols="12" sm="3">
              <v-btn color="grey" text="Cancelar" variant="flat" @click="closeDialog" block></v-btn>
            </v-col>
            <v-col cols="12" sm="3">
              <v-btn color="primary" type="submit" text="Salvar" variant="flat" :loading="loading" block></v-btn>
            </v-col>
          </v-row>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    value: {
      type: Boolean,
      required: true,
    },
    newSupplier: {
      type: Object,
      default: () => ({
        name: '',
        phone: '',
        email: '',
        cnpj: '',
      }),
    },
  },
  data() {
    return {
      show: this.value,
      emailRule: [
        v => {
          if (!v) return true;
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailPattern.test(v) || 'Email inválido';
        },
      ],
      cnpjRule: [
        v => this.isValidCNPJ(v) || 'CNPJ inválido'
      ],
      phoneRule: [
        v => {
          if (!v) return true;
          return this.isValidPhone(v) || 'Telefone inválido';
        }
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório'
      ],
    };
  },
  methods: {
    formatSigla(){

    },
    closeDialog() {
      this.show = false;
    },
    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (valid) {
        const baseData = {
          cnpj: this.newSupplier.cnpj.replace(/\D/g, ''),
          email: this.newSupplier.email,
          nome: this.newSupplier.name,
          telefone: this.newSupplier.phone.replace(/\D/g, ''),
        }
        this.$emit('submitForm', Object.entries(baseData)
          .reduce((acc, [key, value]) => {
            if (value) acc[key] = value;
            return acc;
          }, {}));
        this.closeDialog();
      }
    },
  },
}
</script>
