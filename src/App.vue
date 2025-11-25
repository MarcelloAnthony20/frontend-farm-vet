<template>
  <v-app>
    <!-- Mostrar LeftBar apenas se não for a página de login -->
    <LeftBar v-if="!isLoginPage" />
    
    <v-main :class="{ 'login-main': isLoginPage }">
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import LeftBar from '@/components/LeftBar.vue'

const route = useRoute()

// Computed para verificar se estamos na página de login
const isLoginPage = computed(() => route.path === '/login')
</script>

<style scoped>
/* Estilo específico para a página de login */
.login-main {
  margin-left: 0 !important;
  padding: 0 !important;
}
</style>
