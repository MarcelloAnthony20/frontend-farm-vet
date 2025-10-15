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
        cnpj: '',
      }),
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      nameRule: [
        v => !v || v.length <= 255 || 'Máximo de 255 caracteres'
      ],
      emailRule: [
        v => {
          if (!v) return true;
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailPattern.test(v) || 'Email inválido';
        },
      ],
      emailLengthRule: [
        v => !v || v.length <= 255 || 'Máximo de 255 caracteres'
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
    formatCNPJ() {
      let cnpj = this.newSupplier.cnpj.replace(/\D/g, '')
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2");
      this.newSupplier.cnpj = cnpj;
    },

    formatPhone() {
      let phone = this.newSupplier.phone.replace(/\D/g, '');
      if (phone.length <= 10) {
        phone = phone.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
      } else {
        phone = phone.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
      }
      this.newSupplier.phone = phone;
    },

    isValidCNPJ(cnpj) {
      cnpj = cnpj.replace(/\D/g, '');
      if (cnpj.length != 14 || /^(\d)\1+$/.test(cnpj))
        return false;
      let t = cnpj.length - 2;
      let d = cnpj.substring(t);
      let d1 = this.calcCheckDigit(cnpj.substring(0, t));
      let d2 = this.calcCheckDigit(cnpj.substring(0, t + 1));
      return d === d1.toString() + d2.toString();
    },

    isValidPhone(phone) {
      phone = phone.replace(/\D/g, '');
      return /^(\d{10}|\d{11})$/.test(phone);
    },

    calcCheckDigit(num) {
      let s = 0, pos = num.length - 7;
      for (let i = num.length; i >= 1; i--) {
        s += num.charAt(num.length - i) * pos--;
        pos < 2 && (pos = 9);
      }
      return (s % 11 < 2 ? 0 : 11 - s % 11);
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
          telefone: this.newSupplier.phone.replace(/\D/g, '') || '',
        }
        
        // Remove apenas campos vazios em criação, mantém em edição para permitir remoção
        const payload = Object.entries(baseData).reduce((acc, [key, value]) => {
          // CNPJ e nome são sempre obrigatórios
          if (key === 'cnpj' || key === 'nome') {
            if (value) acc[key] = value;
          } else {
            // Email e telefone podem ser vazios (para remoção)
            acc[key] = value;
          }
          return acc;
        }, {});
        
        this.$emit('submitForm', payload);
        this.closeDialog();
      }
 
  },
}
</script>
