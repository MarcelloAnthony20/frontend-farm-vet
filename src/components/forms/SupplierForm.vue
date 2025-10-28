<!-- eslint-disable vue/no-mutating-props -->
<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="500">
    <v-card :title="isEdit ? 'Editar Fornecedor' : 'Cadastrar Fornecedor'">
      <v-form ref="form" @submit.prevent="submitForm">
        <v-card-text class="pt-0">
          <v-text-field
            class="mb-2"
            v-model="newSupplier.name"
            label="Nome do Fornecedor"
            variant="outlined"
            :rules="[...requiredRule, ...nameRule]"
            maxlength="255"
            counter
            required
          />
          <v-text-field
            class="mb-2"
            v-model="newSupplier.phone"
            label="Telefone (opcional)"
            variant="outlined"
            :rules="phoneRule"
            @input="formatPhone"
            maxlength="15"
          />
          <v-text-field
            class="mb-2"
            v-model="newSupplier.email"
            label="E-mail (opcional)"
            variant="outlined"
            :rules="[...emailRule, ...emailLengthRule]"
            maxlength="255"
            counter
          />
          <v-text-field
            v-model="newSupplier.cnpj"
            label="CNPJ"
            maxlength="18"
            variant="outlined"
            :rules="[...requiredRule, ...cnpjRule]"
            @input="formatCNPJ"
            required
            :disabled="isEdit"
          />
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
/* eslint-disable vue/no-mutating-props */
export default {
  props: {
    loading: Boolean,
    modelValue: {
      type: Boolean,
      required: true
    },
    newSupplier: {
      type: Object,
      default: () => ({
        name: '',
        phone: '',
        email: '',
        cnpj: ''
      })
    },
    isEdit: {
      type: Boolean,
      default: false
    },
    serverErrors: {
      type: Object,
      default: () => ({})
    }
  },

  data() {
    return {
      nameRule: [
        v => !v || v.length <= 255 || 'Máximo de 255 caracteres',
        () => !this.getServerError('nome') || this.getServerError('nome')
      ],
      emailRule: [
        v => {
          if (!v) return true;
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailPattern.test(v) || 'Email inválido';
        },
        () => !this.getServerError('email') || this.getServerError('email')
      ],
      emailLengthRule: [
        v => !v || v.length <= 255 || 'Máximo de 255 caracteres'
      ],
      cnpjRule: [
        v => this.isValidCNPJ(v) || 'CNPJ inválido',
        () => !this.getServerError('cnpj') || this.getServerError('cnpj')
      ],
      phoneRule: [
        v => {
          if (!v) return true;
          return this.isValidPhone(v) || 'Telefone inválido';
        }
      ],
      requiredRule: [
        v => !!v || 'Este campo é obrigatório'
      ]
    };
  },

  watch: {
    serverErrors: {
      handler() {
        // Revalida o formulário quando os erros do servidor mudarem
        this.$nextTick(() => {
          this.$refs.form?.validate()
        })
      },
      deep: true
    }
  },

  methods: {
    getServerError(field) {
      if (!this.serverErrors || !this.serverErrors[field]) return null
      const error = this.serverErrors[field]
      if (error._isUnique) return error._isUnique
      if (error._empty) return error._empty
      if (Array.isArray(error)) return error[0]
      if (typeof error === 'string') return error
      return null
    },

    formatCNPJ() {
      if (!this.newSupplier.cnpj) return;
      const digitsOnly = this.newSupplier.cnpj.replace(/\D/g, '');
      const formatted = digitsOnly
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
      this.newSupplier.cnpj = formatted;
    },

    formatPhone() {
      if (!this.newSupplier.phone) return;
      const digitsOnly = this.newSupplier.phone.replace(/\D/g, '');
      let formatted = '';
      if (digitsOnly.length <= 10) {
        formatted = digitsOnly.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
      } else {
        formatted = digitsOnly.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
      }
      this.newSupplier.phone = formatted;
    },

    isValidCNPJ(cnpj) {
      if (!cnpj) return false;
      const digits = cnpj.replace(/\D/g, '');
      if (digits.length !== 14) return false;
      if (/^(\d)\1{13}$/.test(digits)) return false;

      const calculateCheckDigit = (sequence) => {
        let sum = 0;
        let position = sequence.length - 7;
        for (let i = sequence.length; i >= 1; i--) {
          sum += Number(sequence.charAt(sequence.length - i)) * position--;
          position < 2 && (position = 9);
        }
        return sum % 11 < 2 ? 0 : 11 - (sum % 11);
      };

      const digit1 = calculateCheckDigit(digits);
      const digit2 = calculateCheckDigit(digits);
      const check = digits.substring(digits.length - 2);
      return check === digit1.toString() + digit2.toString();
    },

    isValidPhone(phone) {
      if (!phone) return false;
      const digits = phone.replace(/\D/g, '');
      return digits.length === 10 || digits.length === 11;
    },

    closeDialog() {
      this.$emit('update:modelValue', false);
    },

    async submitForm() {
      const { valid } = await this.$refs.form.validate();
      if (valid) {
        const baseData = {
          cnpj: this.newSupplier.cnpj.replace(/\D/g, ''),
          email: this.newSupplier.email || '',
          nome: this.newSupplier.name,
          telefone: this.newSupplier.phone.replace(/\D/g, '') || ''
        };

        const payload = Object.entries(baseData).reduce((acc, [key, value]) => {
          if (key === 'cnpj' || key === 'nome') {
            if (value) acc[key] = value;
          } else {
            acc[key] = value;
          }
          return acc;
        }, {});

        this.$emit('submitForm', payload);
        // NÃO fecha o dialog aqui - deixa o componente pai decidir
      }
    }
  }
}
</script>
