<template>
  <div>
    <VAppBar app color="blue">
      <VAppBarNavIcon @click="drawer = !drawer" />
      <VToolbarTitle class="white--text">Sistema FarmVet</VToolbarTitle>
      <VSpacer />
      <VBtn icon><VIcon class="white--text">mdi-help-circle</VIcon></VBtn>
      <VBtn icon><VIcon class="white--text">mdi-account</VIcon></VBtn>
    </VAppBar>

    <VNavigationDrawer v-model="drawer" app class="sidebar-drawer">
      <div class="sidebar-header">
        <div class="d-flex align-center pa-4">
          <VBtn
            icon
            variant="text"
            class="me-2"
            @click="drawer = !drawer"
          >
            <VIcon color="white" size="24">mdi-menu</VIcon>
          </VBtn>
        
          <span class="sidebar-title">FarmVet</span>
        </div>
      </div>

      <!-- Menu Items -->
      <VList class="sidebar-menu" nav>
        <VListItem
          v-for="(item, i) in items"
          :key="i"
          :class="['sidebar-item', { 'sidebar-item-active': isActive(item.route) }]"
          link
          @click="goTo(item.route)"
        >
          <template #prepend>
            <VIcon 
              :color="isActive(item.route) ? '#1976d2' : 'white'" 
              size="20"
              class="sidebar-icon"
            >
              {{ item.icon }}
            </VIcon>
          </template>
          <VListItemTitle 
            :class="['sidebar-item-title', { 'sidebar-item-title-active': isActive(item.route) }]"
          >
            {{ item.title }}
          </VListItemTitle>
          <template #append v-if="item.hasSubmenu">
            <VIcon color="white" size="16">mdi-chevron-down</VIcon>
          </template>
        </VListItem>
      </VList>

      
      <div class="sidebar-footer">
        <div class="d-flex align-center justify-space-between pa-4">
    
                    <div class="footer-logo-agetic">
          
            <img 
              :src="logoAgetic" 
              style="max-width: 80px;"
              alt="Logo AGETIC"
              @error="console.log('Erro ao carregar logo AGETIC')"
            />
            
            <VImg
              v-if="false"
              :src="logoAgetic" 
              max-width="80"
              alt="Logo AGETIC"
            />  
          </div>
        
          <div class="footer-logo-ufms">
           
            <img 
              :src="logoUfms" 
              style="max-width: 40px;"
              alt="Logo UFMS"
              @error="console.log('Erro ao carregar logo UFMS')"
            />
           
            <VImg 
              v-if="false"
              :src="logoUfms" 
              max-width="40"
              alt="Logo UFMS"
            />

          </div>
        </div>
      </div>
    </VNavigationDrawer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import logoAgetic from '@/assets/logo-agetic.png'
import logoUfms from '@/assets/logo-ufms.png'

console.log('Logo AGETIC path:', logoAgetic)
console.log('Logo UFMS path:', logoUfms)

const drawer = ref(true)
const router = useRouter()
const route = useRoute()

const items = [
  { 
    title: 'Dashboard', 
    route: '/', 
    icon: 'mdi-view-dashboard',
    hasSubmenu: false
  },
  { 
    title: 'Movimentação', 
    route: '/movimentacao', 
    icon: 'mdi-swap-vertical',
    hasSubmenu: false
  },
  { 
    title: 'Inventário', 
    route: '/inventario', 
    icon: 'mdi-clipboard-list',
    hasSubmenu: false
  },
  { 
    title: 'Fornecedores', 
    route: '/fornecedores', 
    icon: 'mdi-account-group',
    hasSubmenu: false
  },
  { 
    title: 'Setores', 
    route: '/setores', 
    icon: 'mdi-account-multiple',
    hasSubmenu: false
  },
  { 
    title: 'Inventário', 
    route: '/inventario2', 
    icon: 'mdi-warehouse',
    hasSubmenu: false
  },
  { 
    title: 'Relatórios', 
    route: '/relatorios', 
    icon: 'mdi-file-document-multiple',
    hasSubmenu: true
  }
]

function goTo(route) {
  router.push(route)

}

function isActive(itemRoute) {
  return route.path === itemRoute || route.path.startsWith(itemRoute + '/')
}
</script>

<style scoped>
.sidebar-drawer {
  width: 280px !important;
  
  background-image: url('@/assets/backgroundLeftBar.png');
  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover;  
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

.footer-logo-agetic{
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
