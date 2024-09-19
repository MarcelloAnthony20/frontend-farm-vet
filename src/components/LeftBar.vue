<template>
    <v-app>
      <v-navigation-drawer app permanent>
        <v-list>
          <div class="">

                <v-img
                  src="@/assets/ufms_logo_negativo_rgb.png" alt="Logo" max-width="150" class="mx-auto my-4">   
                </v-img>

                <v-list-item-group>
                  <v-list-item v-for="(item, index) in items" :key="index" @click="">
                    <v-row align="center" no-gutters> 
                  <!-- Ícone à esquerda -->
                  <v-col cols="auto">
                    <svg-icon type="mdi" :path="item.icon" class="mr-2"/> 
                  </v-col>
                  <!-- Texto à direita -->
                  <v-col>
                    <v-list-item-title>{{ item.title }}</v-list-item-title>
                  </v-col>
                </v-row>
                  </v-list-item>
                </v-list-item-group>
         
          </div> 
              
              <div class="flex" ></div>

              <div class="mt-12">
                <v-btn class="mr-2" color="white" @click="logout" >
                  <v-icon class="mr-2" icon="mdi-exit-to-app" color="black" end ></v-icon> 
                  Sair 
                </v-btn>
              </div>

              


          
        </v-list>
      </v-navigation-drawer>
    </v-app>
  </template>
  
  <script>
  import SvgIcon from '@jamescoyle/vue-icon';
  import { mdiViewDashboard, mdiArchiveArrowDown, mdiBookOpenVariant, mdiAccountGroup, mdiHomeGroup, mdiFileChart, mdiExitToApp   } from '@mdi/js'; 
  import { components } from 'vuetify/dist/vuetify-labs.js';
  


  export default {

    components: {
        SvgIcon,
    },

    data() {
      return {
        // Itens do menu
        items: [
        { title: "Dashboard", route: "/dashboard", icon: mdiViewDashboard },
        { title: "Movimentação", route: "/movimentacao", icon:  mdiArchiveArrowDown },
        { title: "Inventário", route: "/inventario", icon:  mdiBookOpenVariant },
        { title: "Fornecedores", route: "/fornecedores", icon: mdiAccountGroup },
        { title: "Setores", route: "/setores", icon: mdiHomeGroup },
        { title: "Relatórios", route: "/relatorios", icon: mdiFileChart  },
        ],
      };
    },

    methods: {
      logout() {
        console.log("Logout clicked");
      },
    }


  };
  </script>
  
  <style scoped>
  
  .v-navigation-drawer {
    width: 250px;
    background-color: #0088B7;
    background-image: linear-gradient(to bottom, #0083B0 60%, #003C51 100%);
    
  }

  .menu {
    margin: 0 -1rem,;
  }

  .flex{
    flex: 1 1 1%;
  }

  

  </style>
  