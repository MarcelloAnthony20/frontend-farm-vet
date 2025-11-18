<template>
  <div class="top-bar">
    <v-app-bar app color="blue">
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-toolbar-title class="white--text">FARMVET</v-toolbar-title>
      <v-spacer />
      
      <!-- Menu do usuário logado -->
      <v-menu v-if="authStore.isAuthenticated" offset-y>
        <template #activator="{ props }">
          <v-btn icon v-bind="props">
            <v-icon class="white--text">mdi-account-circle</v-icon>
          </v-btn>
        </template>
        
        <v-card class="user-menu-card">
          <v-card-text class="pa-3">
            <div class="d-flex align-center mb-3">
              <v-avatar color="primary" class="mr-3">
                <v-icon color="white">mdi-account</v-icon>
              </v-avatar>
              <div class="flex-grow-1">
                <div class="font-weight-bold">{{ authStore.userName }}</div>
                <div class="text-body-2 text-grey-darken-1">{{ authStore.userEmail }}</div>
              </div>
              <!-- Botão de configurações dentro do modal -->
              <v-btn 
                icon 
                size="small" 
                color="primary" 
                variant="outlined"
                @click="goToUserSettings"
                title="Editar perfil"
              >
                <v-icon>mdi-cog</v-icon>
              </v-btn>
            </div>
            
            <v-divider class="mb-2" />
            
            <v-btn
              block
              variant="outlined"
              color="error"
              prepend-icon="mdi-logout"
              @click="handleLogout"
              :loading="authStore.isLoading"
            >
              Sair
            </v-btn>
          </v-card-text>
        </v-card>
      </v-menu>
      
      <!-- Botão de login se não estiver autenticado -->
      <v-btn v-else icon @click="goToLogin">
        <v-icon class="white--text">mdi-login</v-icon>
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" app class="sidebar-drawer">
      <v-list class="sidebar-menu" nav>
        <v-list-item
          v-for="(item, i) in items"
          :key="i"
          :class="[
            'sidebar-item',
            { 'sidebar-item-active': isActive(item.route) },
          ]"
          link
          @click="goTo(item.route)"
        >
          <template #prepend>
            <v-icon
              :color="isActive(item.route) ? '#1976d2' : 'white'"
              size="20"
              class="sidebar-icon"
            >
              {{ item.icon }}
            </v-icon>
          </template>
          <v-list-item-title
            :class="[
              'sidebar-item-title',
              { 'sidebar-item-title-active': isActive(item.route) },
            ]"
          >
            {{ item.title }}
          </v-list-item-title>
          <template #append v-if="item.hasSubmenu">
            <v-icon color="white" size="16">mdi-chevron-down</v-icon>
          </template>
        </v-list-item>
      </v-list>

      <div class="sidebar-footer">
        <img
          :src="logoAgetic"
          style="max-width: 100%"
          alt="Logo AGETIC"
          @error="console.log('Erro ao carregar logo AGETIC')"
        />

        <v-img v-if="false" :src="logoAgetic" max-width="80" alt="Logo AGETIC" />
      </div>
    </v-navigation-drawer>
  </div>
</template>

<script setup>
import logoAgetic from "@/assets/images/rodape.png";
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from '@/stores/auth';

const drawer = ref(true);
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const items = [
  {
    title: "Dashboard",
    route: "/",
    icon: "mdi-view-dashboard",
    hasSubmenu: false,
  },
  {
    title: "Movimentação",
    route: "/movimentacao",
    icon: "mdi-swap-vertical",
    hasSubmenu: false,
  },
  {
    title: "Inventário",
    route: "/inventario",
    icon: "mdi-clipboard-list",
    hasSubmenu: false,
  },
  {
    title: "Fornecedores",
    route: "/fornecedores",
    icon: "mdi-account-group",
    hasSubmenu: false,
  },
  {
    title: "Setores",
    route: "/setores",
    icon: "mdi-account-multiple",
    hasSubmenu: false,
  },
  {
    title: "Kit",
    route: "/kit",
    icon: "mdi-medical-bag",
    hasSubmenu: false,
  },
  {
    title: "Desativados",
    route: "/desativados",
    icon: "mdi-archive-outline",
    hasSubmenu: false,
  },
  {
    title: "Relatórios",
    route: "/relatorios",
    icon: "mdi-file-document-multiple",
    hasSubmenu: false,
  },
  {
    title: "Posição de Estoque",
    route: "/estoque",
    icon: "mdi-cube-outline",
    hasSubmenu: false,
  }
];

function goTo(route) {
  router.push(route);
}

function isActive(itemRoute) {
  return route.path === itemRoute || route.path.startsWith(itemRoute + "/");
}

// Função para ir para login
function goToLogin() {
  router.push('/login');
}

// Função para ir para configurações do usuário
function goToUserSettings() {
  router.push('/perfil');
}

// Função para fazer logout
async function handleLogout() {
  try {
    await authStore.logout();
    router.push('/login');
  } catch (error) {
    console.error('Erro no logout:', error);
  }
}
</script>

<style scoped>
.sidebar-drawer {
  width: 280px !important;

  background-image: url("@/assets/images/backgroundLeftBar.png");
  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover;
}

.white--text {
  color: #fff;
  font-family: "Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif;
  font-size: 22px;
  font-style: normal;
  font-weight: 550;
  line-height: normal;
}

.sidebar-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
}

.sidebar-title {
  color: white;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.sidebar-menu {
  background: transparent !important;
  padding: 8px 0;
}

.sidebar-item {
  margin: 2px 12px;
  border-radius: 8px !important;
  min-height: 48px !important;
  padding: 0 16px !important;
  transition: all 0.2s ease;
}

.sidebar-item:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
  transform: translateX(2px);
}

.sidebar-item-active {
  background-color: rgba(255, 255, 255, 0.9) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.sidebar-item-active:hover {
  background-color: rgba(255, 255, 255, 0.95) !important;
}

.sidebar-icon {
  margin-right: 12px !important;
}

.sidebar-item-title {
  color: white !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  letter-spacing: 0.25px;
}

.sidebar-item-title-active {
  color: #1976d2 !important;
  font-weight: 600 !important;
}

.sidebar-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.3);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-logo-agetic {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  image-rendering: crisp-edges;

  img {
    transform: scale(1.7);
    transform-origin: center;
  }
}

.footer-logo-ufms {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  image-rendering: crisp-edges;

  img {
    transform: scale(1.2);
    transform-origin: center;
  }
}

.logo-placeholder {
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
  text-align: center;
  background: rgba(255, 255, 255, 0.1);
  padding: 8px;
  border-radius: 4px;
  border: 1px dashed rgba(255, 255, 255, 0.3);
}

/* Menu do usuário */
.user-menu-card {
  min-width: 280px;
  border-radius: 8px !important;
}

.user-menu-card .v-btn {
  border-radius: 6px !important;
  text-transform: none;
  font-weight: 500;
}

/* Vuetify overrides para garantir o estilo correto */
.v-navigation-drawer__content {
  height: 100% !important;
  display: flex !important;
  flex-direction: column !important;
}

.v-list {
  background: transparent !important;
}

.v-list-item__prepend > .v-icon {
  opacity: 1 !important;
}

.v-list-item-title {
  opacity: 1 !important;
}
</style>