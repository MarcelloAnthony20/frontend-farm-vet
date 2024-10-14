<template>
    <v-dialog v-model="dialog" max-width="80%">
        <!--<v-card>
            <v-card-text>
                <v-stepper>
                    <v-stepper-header>
                        <v-stepper-step :complete="activeStep > 1" step="1"> 
                            Visualizar Item
                        </v-stepper-step>
                        
                        <v-stepper-step step="2">
                            Visualizar Lote
                        </v-stepper-step>
                    </v-stepper-header>
                </v-stepper>
            </v-card-text>
        </v-card> -->
     
        <v-card>
        <v-card-title class="headline">
          {{ item.nome }}
          <v-spacer></v-spacer>
        </v-card-title>
  
        <v-divider></v-divider>
  
        <v-card-text style="border: none;">
          <v-stepper v-model="activeStep" style="border: none;">  
            <v-stepper-items>
              <v-stepper-content step="1">
                <v-row>
                  <v-col cols="12" md="6">
                    <div><strong>Código:</strong> {{ item.id }}</div>
                    <div><strong>CATMAT:</strong> {{ item.codigo_catmat }}</div>
                    <div><strong>Unidade:</strong> {{ item.unidade }}</div>
                    <div><strong>Grupo:</strong> {{ item.tipo_item }}</div>
  
                    <v-switch
                      v-model="item.is_controlado"
                      label="Remédio controlado"
                      class="mt-4"
                      color="#0088B7"
                      :readonly="true"
                    ></v-switch>
  
                    <v-switch
                      v-model="item.is_ativo"
                      label="Desativar Item"
                      color="#0088B7"
                     :readonly="true"
                    ></v-switch>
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
  
                <v-row justify="end" class="mt-4">
                    <v-col cols="auto">
                        <v-btn color="primary" @click="goToNextStep" class="ma-2">
                            Próximo
                        </v-btn>
                    </v-col>
                </v-row>
              </v-stepper-content>
  
              <v-stepper-content step="2">
                
              </v-stepper-content>
            </v-stepper-items>
          </v-stepper>
        </v-card-text>
      </v-card>
    </v-dialog>
  </template>
  
  <script>
  export default {
    props: {
      item: {
        type: Object,
        required: true
      },
      value: {
        type: Boolean,
        required: true
      }
    },
    data() {
      return {
        dialog: this.value,
        activeStep: 1 // Controla o step do stepper
      };
    },
    watch: {
      value(val) {
        this.dialog = val;
      },
      dialog(val) {
        this.$emit('input', val);
      }
    },
    methods: {
      goToNextStep() {
        this.activeStep = 2;
      }
    }
  };
  </script>
  
  <style scoped>
  .headline {
    font-weight: bold;
    font-size: 24px;
  }
  </style>
  
  