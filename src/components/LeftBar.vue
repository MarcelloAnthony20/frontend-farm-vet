<template>
  <div>
    <VAppBar app color="blue">
      <VAppBarNavIcon @click="drawer = !drawer" />
      <VToolbarTitle class="white--text">Sistema FarmVet</VToolbarTitle>
      <VSpacer />
      <VBtn icon><VIcon class="white--text">mdi-help-circle</VIcon></VBtn>
      <VBtn icon><VIcon class="white--text">mdi-account</VIcon></VBtn>
    </VAppBar>

    <VNavigationDrawer v-model:opened="drawer" app class="drawer">
      <VList nav dense class="white--text">

        <VListItem
          v-for="(item, i) in items"
          :key="i"
          link
          @click="goTo(item.route)"
        >
          <VListItemIcon class="me-3">
            <!-- reduzimos o tamanho pra 24px -->
            <SvgIcon type="mdi" :path="item.icon" size="24" class="white--text" />
          </VListItemIcon>
          <VListItemContent>
            <VListItemTitle class="white--text">{{ item.title }}</VListItemTitle>
          </VListItemContent>
        </VListItem>

      </VList>

      <div class="mt-auto pa-4">
        <VDivider class="my-4" />
        <VRow justify="center">
          <VCol cols="8">
            <VImg src="@/assets/logo-agetic.png" max-width="150" />
          </VCol>
          <VCol cols="4" class="d-flex align-center">
            <VImg src="@/assets/logo-ufms.png" max-width="30" />
          </VCol>
        </VRow>
      </div>
    </VNavigationDrawer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import SvgIcon from '@jamescoyle/vue-icon'
import {
  mdiViewDashboard,
  mdiArchiveArrowDown,
  mdiBookOpenVariant,
  mdiAccountGroup,
  mdiHomeGroup,
  mdiWarehouse,          // posição de estoque
  mdiArrowDownBoldBox,   // entrada
  mdiArrowUpBoldBox,     // saída
  mdiChartLineVariant    // consumo
} from '@mdi/js'

const drawer = ref(true)
const router = useRouter()

const items = [
  { title: 'Dashboard',               route: '/',                      icon: mdiViewDashboard },
  { title: 'Movimentação',            route: '/movimentacao',          icon: mdiArchiveArrowDown },
  { title: 'Inventário',              route: '/inventario',            icon: mdiBookOpenVariant },
  { title: 'Fornecedores',            route: '/fornecedores',          icon: mdiAccountGroup },
  { title: 'Setores',                 route: '/setores',               icon: mdiHomeGroup },
  { title: 'Posição de Estoque',      route: '/relatorios/estoque',    icon: mdiWarehouse },
  { title: 'Movimentação de Entrada', route: '/relatorios/entrada',    icon: mdiArrowDownBoldBox },
  { title: 'Movimentação de Saída',   route: '/relatorios/saida',      icon: mdiArrowUpBoldBox },
  { title: 'Relatório de Consumo',    route: '/relatorios/consumo',    icon: mdiChartLineVariant },
]

function goTo(route) {
  router.push(route)
  drawer.value = false
}
</script>

<style scoped>
.drawer {
  width: 250px;
  background: linear-gradient(to bottom, #0083B0 60%, #003C51 100%);
}
.white--text {
  color: white !important;
}

.me-3 {
  margin-inline-end: 12px;
}
</style>
