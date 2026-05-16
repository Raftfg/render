<template>
  <div class="main-content">
    <div class="breadcrumb">
      <h1>Logs & Audit</h1>
      <ul>
        <li><router-link to="/super-admin/dashboard">Tableau de bord</router-link></li>
        <li>Sécurité</li>
      </ul>
    </div>
    <div class="separator-breadcrumb border-top"></div>

    <b-card class="shadow-sm border-0">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="card-title mb-0 font-weight-bold text-primary">Journal d'Audit Global</h4>
        <div class="d-flex">
          <b-input-group class="mr-3" size="sm">
            <b-form-input v-model="searchQuery" placeholder="Rechercher une action..." @input="fetchLogs"></b-form-input>
            <b-input-group-append>
              <b-button variant="primary"><i class="mdi mdi-magnify"></i></b-button>
            </b-input-group-append>
          </b-input-group>
          <b-button variant="success" size="sm" @click="fetchLogs" class="d-flex align-items-center">
            <i class="mdi mdi-refresh mr-1"></i> Rafraîchir
          </b-button>
        </div>
      </div>

      <b-table
        hover
        responsive
        striped
        :items="logs"
        :fields="fields"
        :busy="loading"
        show-empty
        empty-text="Aucun journal d'audit trouvé."
      >
        <template #table-busy>
          <div class="text-center text-primary my-2">
            <b-spinner class="align-middle"></b-spinner>
            <strong>Chargement de l'historique...</strong>
          </div>
        </template>

        <template #cell(created_at)="data">
          <span class="text-muted"><i class="mdi mdi-clock-outline mr-1"></i>{{ formatDate(data.item.created_at) }}</span>
        </template>

        <template #cell(user)="data">
          <div class="font-weight-bold">{{ data.item.user_name || 'Système / Anonyme' }}</div>
          <small class="text-muted">{{ data.item.user_email }}</small>
        </template>

        <template #cell(action)="data">
          <span class="badge badge-light border p-1 font-weight-bold text-dark">
            {{ formatAction(data.item.action) }}
          </span>
        </template>

        <template #cell(severity)="data">
          <b-badge :variant="getSeverityVariant(data.item.severity)" class="p-2 text-capitalize">
            {{ data.item.severity || 'info' }}
          </b-badge>
        </template>

        <template #cell(ip_address)="data">
          <code>{{ data.item.ip_address || '0.0.0.0' }}</code>
        </template>

        <template #cell(details)="data">
          <b-button size="sm" variant="outline-primary" @click="viewDetails(data.item)">
            <i class="mdi mdi-eye"></i> Détails
          </b-button>
        </template>
      </b-table>
      
      <div class="d-flex justify-content-between align-items-center mt-3">
        <span class="text-muted">Total: {{ totalRows }} entrées</span>
        <b-pagination
          v-model="currentPage"
          :total-rows="totalRows"
          :per-page="perPage"
          @change="onPageChange"
          size="sm"
          class="mb-0"
        ></b-pagination>
      </div>
    </b-card>

    <!-- Modal Détails -->
    <b-modal id="log-details-modal" title="Détails de l'Audit" size="lg" hide-footer centered>
      <div v-if="selectedLog">
        <b-row class="mb-3 border-bottom pb-3">
          <b-col md="6">
            <p class="text-muted mb-1 text-uppercase text-12 font-weight-bold">Date & Heure</p>
            <p class="text-15">{{ formatDate(selectedLog.created_at) }}</p>
          </b-col>
          <b-col md="6">
            <p class="text-muted mb-1 text-uppercase text-12 font-weight-bold">Sévérité</p>
            <b-badge :variant="getSeverityVariant(selectedLog.severity)" class="p-2 text-capitalize">
              {{ selectedLog.severity || 'info' }}
            </b-badge>
          </b-col>
        </b-row>
        <b-row class="mb-3 border-bottom pb-3">
          <b-col md="6">
            <p class="text-muted mb-1 text-uppercase text-12 font-weight-bold">Utilisateur / Agent</p>
            <p class="text-15 font-weight-bold mb-0">{{ selectedLog.user_name || 'Système' }}</p>
            <small class="text-muted">{{ selectedLog.user_email }}</small>
          </b-col>
          <b-col md="6">
            <p class="text-muted mb-1 text-uppercase text-12 font-weight-bold">Adresse IP</p>
            <p class="text-15"><code>{{ selectedLog.ip_address || 'Non tracée' }}</code></p>
          </b-col>
        </b-row>
        <b-row class="mb-3">
          <b-col md="12">
            <p class="text-muted mb-1 text-uppercase text-12 font-weight-bold">Action</p>
            <p class="text-15 text-primary font-weight-bold">{{ formatAction(selectedLog.action) }}</p>
          </b-col>
          <b-col md="12" class="mt-2">
            <p class="text-muted mb-1 text-uppercase text-12 font-weight-bold">Description / Payload</p>
            <div class="bg-light p-3 rounded" style="max-height: 200px; overflow-y: auto;">
              <code>{{ selectedLog.description || 'Aucun détail supplémentaire fourni.' }}</code>
            </div>
          </b-col>
        </b-row>
        <div class="text-right mt-4 pt-3 border-top">
          <b-button variant="secondary" @click="$bvModal.hide('log-details-modal')">Fermer</b-button>
        </div>
      </div>
    </b-modal>
  </div>
</template>

<script>
import superAdminService from "@/_services/superAdminService";

export default {
  name: "SuperAdminAudit",
  data() {
    return {
      logs: [],
      loading: true,
      searchQuery: "",
      currentPage: 1,
      perPage: 15,
      totalRows: 0,
      selectedLog: null,
      fields: [
        { key: "created_at", label: "Date & Heure", sortable: true },
        { key: "user", label: "Agent / Hôpital" },
        { key: "action", label: "Action" },
        { key: "severity", label: "Niveau", class: "text-center" },
        { key: "ip_address", label: "Adresse IP" },
        { key: "details", label: "Détails", class: "text-right" },
      ],
    };
  },
  mounted() {
    this.fetchLogs();
  },
  methods: {
    async fetchLogs() {
      this.loading = true;
      try {
        const response = await superAdminService.getAuditLogs({
          page: this.currentPage,
          per_page: this.perPage,
          search: this.searchQuery
        });
        
        if (response.data && response.data.data) {
          const responseData = response.data.data;
          this.logs = responseData.data || responseData; 
          this.totalRows = responseData.total || this.logs.length;
        } else {
          this.logs = [];
          this.totalRows = 0;
        }
      } catch (error) {
        console.error("Erreur récupération logs:", error);
        this.$bvToast.toast("Erreur lors du chargement des logs d'audit.", { variant: "danger", solid: true });
      } finally {
        this.loading = false;
      }
    },
    onPageChange(page) {
      this.currentPage = page;
      this.fetchLogs();
    },
    formatDate(dateString) {
      if (!dateString) return "-";
      const options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' };
      return new Date(dateString).toLocaleDateString('fr-FR', options);
    },
    formatAction(actionString) {
      if (!actionString) return "Action Inconnue";
      // Convert "super_admin.login_success" to "Super admin login success"
      return actionString.replace(/_/g, ' ').replace(/\./g, ' > ').replace(/\b\w/g, l => l.toUpperCase());
    },
    getSeverityVariant(severity) {
      const s = String(severity).toLowerCase();
      if (s === 'critical' || s === 'error' || s === 'danger') return 'danger';
      if (s === 'warning') return 'warning';
      if (s === 'success') return 'success';
      return 'info';
    },
    viewDetails(log) {
      this.selectedLog = log;
      this.$bvModal.show('log-details-modal');
    }
  }
};
</script>

<style scoped>
.breadcrumb { background: transparent; padding-left: 0; }
.b-table >>> th { background-color: #f8f9fa; border-top: none; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px; color: #6c757d; }
.b-table >>> td { vertical-align: middle; }
</style>
