<!-- eslint-disable vue/no-mutating-props -->
<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="500" persistent>
    <v-card class="supplier-form-dialog">
      <v-card-title class="dialog-title">
        <div class="d-flex align-center justify-space-between">
          <span>{{ isEdit ? 'Editar Fornecedor' : 'Adicionar Fornecedor' }}</span>
          <v-btn icon variant="text" size="small" @click="closeDialog" :disabled="loading">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>
      
      <v-form ref="form" @submit.prevent="submitForm">
        <v-card-text class="dialog-content">
          <div class="form-fields">
            <v-text-field
              v-model="newSupplier.name"
              label="Nome do Fornecedor"
              variant="outlined"
              density="comfortable"
              :rules="[...requiredRule, ...nameRule]"
              maxlength="255"
              counter
              required
            />
            <v-text-field
              v-model="newSupplier.phone"
              label="Telefone (opcional)"
              variant="outlined"
              density="comfortable"
              :rules="phoneRule"
              @input="formatPhone"
              maxlength="15"
            />
            <v-text-field
              v-model="newSupplier.email"
              label="E-mail (opcional)"
              variant="outlined"
              density="comfortable"
              :rules="[...emailRule, ...emailLengthRule]"
              maxlength="255"
              counter
            />
            <v-text-field
              v-model="newSupplier.cnpj"
              label="CNPJ"
              maxlength="18"
              variant="outlined"
              density="comfortable"
              :rules="[...requiredRule, ...cnpjRule]"
              @input="formatCNPJ"
              required
              :disabled="isEdit"
            />
          </div>
        </v-card-text>

        <v-card-actions class="dialog-actions pa-4">
          <v-btn
            variant="outlined"
            color="grey"
            @click="closeDialog"
            :disabled="loading"
          >
            <v-icon left>mdi-close</v-icon>
            CANCELAR
          </v-btn>
          <v-spacer />
          <v-btn
            variant="flat"
            color="success"
            type="submit"
            :loading="loading"
            :disabled="loading"
          >
            <v-icon left>{{ isEdit ? 'mdi-pencil' : 'mdi-plus' }}</v-icon>
            {{ isEdit ? 'ATUALIZAR' : 'ADICIONAR' }}
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script>
/* eslint-disable vue/no-mutating-props */
import { format as formatCNPJ, isValid as isValidCNPJ } from '@fnando/cnpj';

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
        v => isValidCNPJ(v) || 'CNPJ inválido',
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
    },
    // Limpa erros do servidor quando o usuário modifica os campos
    'newSupplier.cnpj'() {
      this.clearFieldError('cnpj')
    },
    'newSupplier.name'() {
      this.clearFieldError('nome')
    },
    'newSupplier.email'() {
      this.clearFieldError('email')
    },
    'newSupplier.phone'() {
      this.clearFieldError('telefone')
    }
  },

  methods: {
    clearFieldError(fieldName) {
      if (this.serverErrors[fieldName]) {
        this.$emit('clearServerError', fieldName)
        this.$nextTick(() => {
          this.$refs.form?.validate()
        })
      }
    },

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
      // Usa a função de formatação da biblioteca
      const formatted = formatCNPJ(this.newSupplier.cnpj);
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
          nome: this.newSupplier.name
        };
        if (this.newSupplier.email && this.newSupplier.email.trim()) {
          baseData.email = this.newSupplier.email.trim();
        }
        if (this.newSupplier.phone && this.newSupplier.phone.replace(/\D/g, '')) {
          baseData.telefone = this.newSupplier.phone.replace(/\D/g, '');
        }

        this.$emit('submitForm', baseData);
        // NÃO fecha o dialog aqui - deixa o componente pai decidir
      }
    }
  }
}
</script>

<style scoped>
/* Modal de Formulário */
.supplier-form-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.dialog-title {
  background: linear-gradient(135deg, #1887B4 0%, #5ba3b8 100%);
  color: white;
  padding: 20px 24px;
  font-size: 20px;
  font-weight: 600;
}

.dialog-title .v-btn {
  color: white;
}

.dialog-content {
  padding: 32px 24px !important;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dialog-actions {
  border-top: 1px solid #e0e0e0;
  background-color: #fafafa;
}

.dialog-actions .v-btn {
  min-width: 120px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-radius: 6px;
  padding: 8px 24px;
}

.dialog-actions .v-btn[color="grey"] {
  border: 2px solid #9e9e9e;
  color: #616161;
}

.dialog-actions .v-btn[color="grey"]:hover {
  background-color: #f5f5f5;
  border-color: #757575;
}

.dialog-actions .v-btn[color="success"] {
  background: linear-gradient(135deg, #4caf50 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  transition: all 0.3s ease;
}

.dialog-actions .v-btn[color="success"]:hover {
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
  transform: translateY(-2px);
}

/* Estilos dos campos de formulário */
:deep(.v-field--variant-outlined) {
  background-color: #fafafa;
  border-radius: 8px;
}

:deep(.v-field--variant-outlined .v-field__outline) {
  border-color: #e0e0e0;
}

:deep(.v-field--variant-outlined.v-field--focused .v-field__outline) {
  border-color: #1887B4;
  border-width: 2px;
}

:deep(.v-label) {
  color: #424242;
  font-weight: 500;
}

:deep(.v-field--variant-outlined .v-field__input) {
  padding: 12px 16px;
  font-size: 14px;
}
</style>
