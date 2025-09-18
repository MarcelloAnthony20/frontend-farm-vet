<template>
  <v-row class="ma-0" justify="center">
    <v-col class="ma-3 pa-0" cols="12" sm="10">
      <v-container>
        <v-row justify="center">
          <v-col cols="12" sm="8" md="6" align-self="center">
            <v-text-field
              v-model="search"
              label="Pesquisar"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="4" md="3" align-self="center">
            <v-btn class="text-none" @click="openForm" color="green" text="Adicionar Setor" variant="flat"
              block></v-btn>
          </v-col>
        </v-row>
      </v-container>
      <v-table>
        <thead>
          <tr>
            <th class="text-center">Código</th>
            <th class="text-center">Setor</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="setor in setores" :key="setor.id" class="text-center">
            <td>{{ setor.codigo }}</td>
            <td>{{ setor.nome }}</td>
            <td>
                <div @click="editarSetor(setor)" style="cursor: pointer; display: inline-block;">
                <v-icon :color="'primary'" :size="iconSize">mdi-eye</v-icon>
                </div>
                <div @click="removerSetor(setor.codigo)" style="cursor: pointer; display: inline-block; margin-left: 8px;">
                  <v-icon :color="'red'" :size="iconSize">mdi-delete</v-icon>
                </div>
            </td>
          </tr>
        </tbody>
      </v-table>
      <v-col v-if="items && items.length !== 0" cols="12">
            <v-pagination
              v-model="page"
              active-color="blue"
              :length="maxPage"
              @update:model-value="onPageChange"
            />
          </v-col>
    </v-col>
  </v-row>

  <v-dialog v-model="dialog" max-width="500">
    <v-card>
      <v-card-title>
        <span class="text-h6">{{ editando ? 'Editar Setor' : 'Adicionar Setor' }}</span>
      </v-card-title>
      <v-form @submit.prevent="salvarSetor">
        <v-card-text>
          <v-text-field :rules="codigoRules" v-model="novoSetor.codigo" label="Código" :disabled="editando" />
          <v-text-field :rules="nomeRules" v-model="novoSetor.nome" label="Nome" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="grey" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="green" :loading="saving" :disabled="saving" type="submit">Salvar</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>

  <v-snackbar v-model="snackbarSuccess" :timeout="2000" color="green">
    {{ snackMessage }}
  </v-snackbar>
  <v-snackbar v-model="snackbarError" :timeout="2000" color="red">
    {{ snackMessage }}
  </v-snackbar>
</template>

<script>
import apiSector from '@/services/apiSector';

function debounce(fn, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), delay);
  };
}

export default {
  data() {
    return {
      dialog: false,
      loading: false,
      search: '',
      codigoOriginal: '',
      setores: [],
      items: [],
      snackbarError: false,
      snackbarSuccess: false,
      saving: false,
      snackMessage: '',
      totalPages: 1,
      page: 1,
      dialog: false,
      editando: false,
      novoSetor: { codigo: '', nome: '' },
      btnSize: Math.max(32, Math.min(32, window.innerWidth / 40)),
      iconSize:  Math.max(13, Math.min(23, window.innerWidth / 40)),
      codigoRules: [
        v => !!v && v.trim().length > 0 || 'O campo Código é obrigatório',
        v => !v || v.length <= 255 || 'Máximo de 255 caracteres'
      ],
      nomeRules: [
        v => !!v && v.trim().length > 0 || 'O campo Nome é obrigatório',
        v => !v || v.length <= 255 || 'Máximo de 255 caracteres'
      ],
    };
  },
  created() {
    this.loadSetores();
  },
  methods: {
    openForm() {
      this.novoSetor = { codigo: '', nome: '' };
      this.dialog = true;
      this.editando = false;
    },
    editarSetor(setor) {
      this.novoSetor = { ...setor };
      this.codigoOriginal = setor.codigo;
      this.editando = true;
      this.dialog = true;
    },
    async salvarSetor() {
      if (this.saving) return;
      this.saving = true;
      try {
        if (this.editando) {
          const novoCodigo = this.novoSetor.codigo !== this.codigoOriginal ? this.novoSetor.codigo : undefined;
          await apiSector.editSector(this.codigoOriginal, this.novoSetor.nome, novoCodigo);
          this.snackMessage = 'Setor atualizado com sucesso!';
        } else {
          if (!this.novoSetor.codigo || !this.novoSetor.nome) {
            this.snackMessage = 'Código e Nome são obrigatórios.';
            this.snackbarError = true;
            this.saving = false;
            return;
          }
          await apiSector.createSector(this.novoSetor);
          this.snackMessage = 'Setor adicionado com sucesso!';
        }
        this.dialog = false;
        await this.loadSetores(this.search, this.page, true);
        this.snackbarSuccess = true;
      } catch (error) {
        this.snackMessage = this.editando ? 'Erro ao editar setor.' : 'Erro ao adicionar setor.';
        this.snackbarError = true;
      } finally {
        this.saving = false;
      }
    },
    async loadSetores(query = '', page = 1, isSearch = false) {
      const apiPage = Math.ceil(page / 6);
      if (this.apiPage !== apiPage || isSearch) {
        this.errorMessage = false;
        this.loading = true;
        let res;
        if (query) {
          res = await apiSector.searchSectors({ query, page: apiPage, limit: 60 });
        } else {
          res = await apiSector.searchSectors({ page: apiPage, limit: 60 });
        }
        if (res.success === false) {
          this.errorMessage = true;
          this.setores = [];
          this.maxPage = 1;
          this.totalPages = 1;
        } else {
          this.apiPage = apiPage;
          this.items = res.data || [];
          const total = res.pagination?.total_setores ?? this.items.length;
          this.maxPage = Math.ceil(total / 10);
          this.totalPages = this.maxPage;
        }
        this.loading = false;
      }
      this.page = page;
      const startIdx = ((page - 1) % 6) * 10;
      this.setores = this.items.slice(startIdx, startIdx + 10).map((item, idx) => ({
        id: startIdx + idx,
        codigo: item.codigo,
        nome: item.nome
      }));
    },
      onPageChange(page) {
    this.loadSetores(this.search, page);
  },
    async onSearch(page = 1) {
      if (!this.search.trim()) {
        await this.loadSetores(page);
        return;
      }
      try {
        const response = await apiSector.searchSectors({
          query: this.search,
          page: String(page),
          limit: '60'
        });
        this.setores = response.data;
        this.totalPages = response.totalPages || 1;
        this.page = page;
        // Atualiza a listagem após buscar
        await this.loadSetores(this.search, this.page, true);
      } catch (error) {
        console.error('Erro na requisição de busca:', error);
        this.snackMessage = 'Erro ao buscar setores.';
        this.snackbarError = true;
      }
    },
    async removerSetor(codigo) {
      try {
        await apiSector.deleteSector(codigo);
        this.snackMessage = 'Setor removido com sucesso!';
        this.snackbarSuccess = true;
        await this.loadSetores(this.search, this.page, true);
      } catch (error) {
        this.snackMessage = 'Erro ao remover setor.';
        this.snackbarError = true;
      }
    },
  },
    watch: {
    search: debounce(function () {
      this.loadSetores(this.search, 1, true);
    }, 250)
  },
};
</script>
