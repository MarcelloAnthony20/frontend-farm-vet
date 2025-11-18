<template>
  <div class="kit-page">
    <v-container fluid class="page-root">
      <div class="page-header mb-4">
        <h1 class="page-title">{{ headerTitle }}</h1>
        <p class="page-subtitle">{{ headerSubtitle }}</p>
      </div>
      <div class="content">
        <v-tabs
          v-model="activeTab"
          align-tabs="center"
          color="primary"
          grow
          class="reports-tabs"
        >
          <v-tab :value="0">Movimentação de Kit</v-tab>
          <v-tab :value="1">Template de Kit</v-tab>
        </v-tabs>

        <v-tabs-window v-model="activeTab" class="content-card">
          <v-tabs-window-item :value="0">
            <v-card flat>
              <v-card-text>
                <!-- Movimentação de Kit (aba 0) -->
                <MovimentacaoKit :key="'movimentacao-' + activeTab" />
              </v-card-text>
            </v-card>
          </v-tabs-window-item>

          <v-tabs-window-item :value="1">
            <v-card flat>
              <v-card-text>
                <!-- Template de Kit (aba 1) -->
                <TemplateKit
                  @redirectTo="changeTab"
                  :key="'template-' + activeTab"
                />
              </v-card-text>
            </v-card>
          </v-tabs-window-item>
        </v-tabs-window>
      </div>
    </v-container>
  </div>
</template>

<script>
import apiLote from "@/services/apiLote";
import TemplateKit from "@/components/TemplateKit.vue";
import MovimentacaoKit from "@/components/MovimentacaoKit.vue";

export default {
  components: {
    TemplateKit,
    MovimentacaoKit,
  },
  data() {
    return {
      activeTab: 0,
    };
  },
  computed: {
    headerSubtitle() {
      switch (this.activeTab) {
        case 0:
          return "Adicione, cancele ou finalize suas movimentações de Kit";
        case 1:
          return "Crie ou exclua templates de Kit";
        default:
          return "Adicione, cancele ou finalize suas movimentações de Kit";
      }
    },
    headerTitle() {
      switch (this.activeTab) {
        case 0:
          return "Movimentações de Kit";
        case 1:
          return "Templates de Kit";
        default:
          return "Movimentações de Kit";
      }
    },
  },

  methods: {
    changeTab(tab) {
      this.activeTab = tab;
    },
  },
};
</script>

<style>
.kit-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f2f5 0%, #e8eaf0 100%);
  padding: 20px 0;
  position: flex;
}

.kit-page::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(
      circle at 30% 20%,
      rgba(74, 144, 164, 0.05) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 70% 80%,
      rgba(91, 163, 184, 0.05) 0%,
      transparent 50%
    );
  pointer-events: none;
  z-index: 1;
}

.page-header {
  background: linear-gradient(135deg, #1887b4 0%, #5ba3b8 100%);
  color: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  margin-left: 25px;
  margin-right: 0px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: absolute;
  z-index: 5;
  width: 93%;
}

.content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.1);
  position: relative;
  margin-top: 60px;
  z-index: 2;
  margin-left: 5px;
  padding-top: 70px;
  padding-left: 0%;
  padding-right: 0%;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 6px 0;
}

.page-subtitle {
  font-size: 16px;
  opacity: 0.95;
  margin: 0;
}

.page-root {
  position: relative;
  padding-left: 40px;
  padding-right: 25px;
}

.page-root::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(
      circle at 30% 20%,
      rgba(74, 144, 164, 0.05) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 70% 80%,
      rgba(91, 163, 184, 0.05) 0%,
      transparent 50%
    );
  pointer-events: none;
  z-index: 1;
}

.page-root {
  min-height: 100vh;
}

.custom-table thead th {
  background-color: #f5f5f5 !important;
  color: #424242 !important;
  text-align: center !important;
  width: 33.33%;
  vertical-align: middle !important;
}

.custom-table thead th .v-data-table-header__content {
  justify-content: center !important;
  display: flex !important;
  width: 100%;
}

.custom-table tbody td {
  text-align: center;
  width: 33.33%;
}

.section-title {
  color: #6b7280;
  font-size: 20px;
  font-weight: 500;
  margin: 0 0 8px 0;
}

.section-spaced {
  margin-top: 12px;
}

.section-separator {
  border: none;
  border-bottom: 1px solid #e6e9ef;
  margin: 0 0 16px 0;
}

.section-content {
  padding-left: 20px;
  padding-right: 20px;
}

.reports-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0);
  margin-bottom: 0;
  margin-left: 20px;
  margin-right: 20px;
  padding-top: 0px;
  position: relative;
  z-index: 2;
}
:deep(.v-tabs) {
  background: white;
  border-radius: 8px 8px 0 0;
}

:deep(.v-tab) {
  text-transform: none;
  font-weight: 500;
  color: #424242;
  transition: all 0.2s ease;
}

:deep(.v-tab--selected) {
  color: #1887b4;
  font-weight: 600;
}

:deep(.v-tabs-window) {
  background: white;
}

:deep(.v-tabs-window-item) {
  padding: 0;
}

:deep(.v-card) {
  box-shadow: none !important;
  background: transparent !important;
}

@media (max-width: 768px) {
  .reports-tabs {
    margin-left: 8px;
    margin-right: 8px;
    border-radius: 8px;
  }
}
</style>
