<template>
  <div class="main-content">
    <div class="breadcrumb">
      <h1>Super Admin</h1>
      <ul>
        <li><a href="#">Tableau de bord</a></li>
      </ul>
    </div>
    <div class="separator-breadcrumb border-top"></div>

    <b-row v-if="loading">
      <b-col md="12" class="text-center mt-5">
        <b-spinner variant="primary" label="Spinning"></b-spinner>
      </b-col>
    </b-row>

    <div v-else>
      <b-row>
        <!-- Hôpitaux Actifs -->
        <b-col lg="3" md="6" sm="12">
          <b-card class="card-icon-bg card-icon-bg-primary o-hidden mb-30 text-center">
            <i class="i-Hospital"></i>
            <div class="content">
              <p class="text-muted mt-2 mb-0">Hôpitaux Actifs</p>
              <p class="text-primary text-24 line-height-1 mb-2">{{ stats?.hospitals?.active || 0 }}</p>
            </div>
          </b-card>
        </b-col>

        <!-- Abonnements Actifs -->
        <b-col lg="3" md="6" sm="12">
          <b-card class="card-icon-bg card-icon-bg-success o-hidden mb-30 text-center">
            <i class="i-Billing"></i>
            <div class="content">
              <p class="text-muted mt-2 mb-0">Abonnements Actifs</p>
              <p class="text-success text-24 line-height-1 mb-2">{{ stats?.subscriptions?.active || 0 }}</p>
            </div>
          </b-card>
        </b-col>

        <!-- Nouveaux Hôpitaux (Mois) -->
        <b-col lg="3" md="6" sm="12">
          <b-card class="card-icon-bg card-icon-bg-info o-hidden mb-30 text-center">
            <i class="i-Add-User"></i>
            <div class="content">
              <p class="text-muted mt-2 mb-0">Nouveaux (Ce mois)</p>
              <p class="text-info text-24 line-height-1 mb-2">{{ stats?.hospitals?.new_this_month || 0 }}</p>
            </div>
          </b-card>
        </b-col>

        <!-- Revenu (Mois) -->
        <b-col lg="3" md="6" sm="12">
          <b-card class="card-icon-bg card-icon-bg-warning o-hidden mb-30 text-center">
            <i class="i-Financial"></i>
            <div class="content">
              <p class="text-muted mt-2 mb-0">Revenus (Ce mois)</p>
              <p class="text-warning text-24 line-height-1 mb-2">{{ formatCurrency(stats?.revenue?.this_month) }}</p>
            </div>
          </b-card>
        </b-col>
      </b-row>

      <b-row>
        <!-- Activité Récente -->
        <b-col md="12">
          <b-card class="mb-30" title="Activité Récente">
            <div class="table-responsive">
              <table class="table text-center">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Hôpital</th>
                    <th scope="col">Action</th>
                    <th scope="col">Description</th>
                    <th scope="col">Sévérité</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="log in recentActivity" :key="log.id">
                    <td>{{ formatDate(log.created_at) }}</td>
                    <td>{{ log.hospital_name || '-' }}</td>
                    <td>{{ log.event }}</td>
                    <td class="text-left">{{ log.description }}</td>
                    <td>
                      <b-badge :variant="getSeverityVariant(log.severity)">{{ log.severity }}</b-badge>
                    </td>
                  </tr>
                  <tr v-if="recentActivity.length === 0">
                    <td colspan="5">Aucune activité récente.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </b-card>
        </b-col>
      </b-row>
    </div>
  </div>
</template>

<script>
import superAdminService from "@/_services/superAdminService";
import moment from "moment";

export default {
  name: "SuperAdminDashboard",
  data() {
    return {
      loading: true,
      stats: null,
      recentActivity: [],
    };
  },
  async mounted() {
    await this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      try {
        const [statsRes, activityRes] = await Promise.all([
          superAdminService.getDashboardStats(),
          superAdminService.getRecentActivity()
        ]);
        
        if (statsRes.data.success) {
          this.stats = statsRes.data.data;
        }
        if (activityRes.data.success) {
          this.recentActivity = activityRes.data.data;
        }
      } catch (error) {
        this.makeToast("danger", "Erreur", "Impossible de charger les données du tableau de bord.");
      } finally {
        this.loading = false;
      }
    },
    formatCurrency(value) {
      if (!value) return "0 XOF";
      return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF" }).format(value);
    },
    formatDate(date) {
      return moment(date).format("DD/MM/YYYY HH:mm");
    },
    getSeverityVariant(severity) {
      switch (severity) {
        case 'critical': return 'danger';
        case 'warning': return 'warning';
        default: return 'info';
      }
    },
    makeToast(variant = null, title = null, msg = null) {
      this.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true,
      });
    },
  },
};
</script>
