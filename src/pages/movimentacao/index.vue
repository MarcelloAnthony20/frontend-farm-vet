<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-card color="secondary" class="pa-4 mb-4" outlined>
          <div class="text-h5 font-weight-bold mb-4">Movimentação</div>
          <div class="mb-4">
            Selecione uma das opções para mostrar as movimentações.
          </div>
        </v-card>

        <v-card
          class="pa-4 mb-4"
          color="white"
          rounded="0.5rem"
          outlined
          style="border: 1px solid #eee; border-radius: 8px"
          justify="center"
        >
          <v-row class="mb-4" align="center" justify="space-between">
            <v-col cols="12" md="3">
              <v-select
                data-testid="select-type"
                v-model="type"
                :items="['Entrada', 'Perda', 'Saída', 'Vencimento']"
                variant="outlined"
                @update:model-value="loadData(query, 1, 1)"
                hide-details
              ></v-select>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                data-testid="input-search"
                v-model="query"
                @update:model-value="loadData(query, 1, 1)"
                :placeholder="placeholder"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="3" align-self="center">
              <v-btn
                class="text-none"
                color="green"
                @click="this.$router.push('/movimentacao/adicionar')"
                block
              >
                <v-icon start>mdi-plus</v-icon>

                Adicionar Movimentação
              </v-btn>
            </v-col>

            <v-col v-if="loading" class="mt-4 text-center text-body-1">
              <v-progress-circular
                color="primary"
                indeterminate
              ></v-progress-circular>
            </v-col>
            <v-col v-else>
              <v-table v-if="movements.length != 0">
                <thead>
                  <tr>
                    <th
                      class="text-center"
                      v-for="col in columns"
                      :key="col"
                      scope="col"
                    >
                      {{ col }}
                    </th>
                    <th class="text-center" scope="col">Data</th>
                    <th class="text-center" scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="mov in pageMovements" :key="mov.id">
                    <td class="text-center">{{ mov.id }}</td>

                    <td class="text-center" v-if="type === 'Saída'">
                      {{ mov?.setor?.nome || mov.setor_codigo }}
                    </td>
                    <td class="text-center" v-else-if="type === 'Entrada'">
                      {{
                        mov.fornecedor?.nome ||
                        mov.fornecedor_id ||
                        "Nome não renderizado"
                      }}
                    </td>
                    <td class="text-center" v-else>{{ mov?.id || "" }}</td>

                    <td class="text-center" v-if="type === 'Entrada'">
                      {{ formatDate(mov.data) }}
                    </td>
                    <td class="text-center" v-else>
                      {{ formatDate(mov.data) }}
                    </td>

                    <td class="text-center">
                      <v-btn
                        icon="mdi-eye"
                        variant="text"
                        @click="showDetails(mov)"
                      ></v-btn>
                    </td>
                  </tr>
                </tbody>
              </v-table>
              <p v-else-if="errorMessage" class="mt-4 text-center text-body-1">
                Um erro ocorreu no sistema, tente novamente mais tarde
              </p>
              <p v-else class="mt-4 text-center text-body-1">
                Não há movimentações cadastradas
              </p>
            </v-col>
            <v-col v-if="movements.length != 0" cols="12">
              <v-pagination
                v-model="page"
                active-color="blue"
                :length="maxPage"
                @update:model-value="pageChange"
              ></v-pagination>
            </v-col>
          </v-row>
        </v-card>
      </v-container>
    </v-col>
  </v-row>

  <MovementDetails
    ref="movementDetails"
    :movement="selectedMovement"
    :supplierList="supplierList"
    :type="type"
  />
</template>

<script>
import apiMovement from "@/services/apiMovement";
import apiSupplier from "@/services/apiSupplier";

export default {
  data() {
    return {
      errorMessage: false,
      loading: false,
      movements: [],
      pageMovements: [],
      page: 1,
      apiPage: 0,
      maxPage: 0,
      query: "",
      type: "Saída",

      selectedMovement: {},
      supplierList: {},

      columnsByType: {
        Entrada: ["Movimentação ID", "Fornecedor"],
        Perda: ["Movimentação ID", "Lote"],
        Saída: ["Movimentação ID", "Setor"],
        Vencimento: ["Movimentação ID", "Lote"],
      },
      placeholdersByType: {
        Entrada: "Pesquisar por fornecedor, CNPJ ou Id de Lote",
        Perda: "Pesquisar por lote",
        Saída: "Pesquisar por setor",
        Vencimento: "Pesquisar por lote",
      },
    };
  },
  computed: {
    columns() {
      return this.columnsByType[this.type];
    },

    placeholder() {
      return this.placeholdersByType[this.type];
    },
  },
  methods: {
    formatDate(dateString) {
      const [year, month, day] = dateString.split("-");
      return `${day}/${month}/${year}`;
    },

    async loadData(query, page, isSearch) {
      const apiPage = Math.ceil(page / 6);
      if (this.apiPage != apiPage || isSearch) {
        this.errorMessage = false;
        this.loading = true;
        let res;

        let searchQuery = query;
        if (this.type === "Entrada" && searchQuery) {
          const digits = searchQuery.replace(/\D/g, "");
          console.log("CNPJ digits:", digits.length);
          if (digits.length == 14) {
            query = digits;
          }
        }

        if (this.type === "Entrada") {
          res = await apiMovement.searchMovementEntry(query, apiPage);
        } else if (this.type === "Perda") {
          res = await apiMovement.searchMovementLoss(query, apiPage);
        } else if (this.type === "Saída") {
          res = await apiMovement.searchMovement(query, apiPage);
        } else {
          res = await apiMovement.searchMovementDue(query, apiPage);
        }

        if (res.error) {
          this.errorMessage = true;
        } else {
          this.apiPage = apiPage;
          this.movements = res.data;
          if (this.type === "Entrada") {
            this.maxPage = Math.ceil(res.pagination.total_lotes / 10);
          } else {
            this.maxPage = Math.ceil(res.pagination.total_movimentacao / 10);
          }
        }
        this.loading = false;
      }
      this.page = page;

      const startIdx = ((page - 1) % 6) * 10;
      this.pageMovements = this.movements.slice(startIdx, startIdx + 10);
    },

    async loadSuppliers() {
      const supplierList = await apiSupplier.getSupplier();
      this.supplierList = supplierList;
    },

    pageChange(page) {
      this.loadData(this.query, page, 0);
    },

    showDetails(movement) {
      this.selectedMovement = movement;
      this.$refs.movementDetails.open();
    },
  },
  mounted() {
    this.loadData(this.query, this.page, 1);
    this.loadSuppliers();
  },
};
</script>
