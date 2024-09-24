<template>
  <v-app>
    <v-app-bar app color="#0088B7">
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-toolbar-title>Sistema FarmVet</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn icon>
        <v-icon>mdi-help-circle</v-icon>
      </v-btn>
      <v-btn icon>
        <v-icon>mdi-account</v-icon>
      </v-btn>
    </v-app-bar>

    <!--Menu Lateral-->>
    <v-navigation-drawer v-model="drawer" app>

      <v-list class="d-flex flex-column h-100">
        <div class="ma-2 pa-2">

          <v-list-item-group>
            <v-list-item v-for="(item, index) in items" :key="index" @click="">
              <v-row align="center" no-gutters>
                <!-- Ícone à esquerda -->
                <v-col cols="auto">
                  <svg-icon type="mdi" :path="item.icon" class="mr-2" />
                </v-col>
                <!-- Texto à direita -->
                <v-col>
                  <v-list-item-title>{{ item.title }}</v-list-item-title>
                </v-col>
              </v-row>
            </v-list-item>
          </v-list-item-group>

        </div>

        <div class="ma-2 pa-2 mt-auto">
          <v-divider class="my-4"></v-divider>
          <v-row justify="center" class="">
            <v-col cols="8">
              <v-img src="@/assets/logo-agetic.png" alt="Logo 1" max-width="150"   />
            </v-col>
            <v-col align-self="center" cols="4">
              <v-img src="@/assets/logo-ufms.png" alt="Logo 2" max-width="30"  />
            </v-col>
          </v-row>
        </div>


      </v-list>
    </v-navigation-drawer>





  </v-app>
</template>

<script>
import SvgIcon from '@jamescoyle/vue-icon';
import { mdiViewDashboard, mdiArchiveArrowDown, mdiBookOpenVariant, mdiAccountGroup, mdiHomeGroup, mdiFileChart, mdiExitToApp } from '@mdi/js';
import { components } from 'vuetify/dist/vuetify-labs.js';



export default {

  components: {
    SvgIcon,
  },

  data() {
    return {
      drawer: true,
      // Itens do menu
      items: [
        { title: "Dashboard", route: "/dashboard", icon: mdiViewDashboard },
        { title: "Movimentação", route: "/movimentacao", icon: mdiArchiveArrowDown },
        { title: "Inventário", route: "/inventario", icon: mdiBookOpenVariant },
        { title: "Fornecedores", route: "/fornecedores", icon: mdiAccountGroup },
        { title: "Setores", route: "/setores", icon: mdiHomeGroup },
        { title: "Relatórios", route: "/relatorios", icon: mdiFileChart },
      ],
    };
  },



};
</script>

<style scoped>
.v-navigation-drawer {
  width: 250px;
  background-color: #0088B7;
  background-image: linear-gradient(to bottom, #0083B0 60%, #003C51 100%);

}
</style>