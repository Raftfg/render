<template>
  <div class="main-content">
    <div class="breadcrumb">
      <h1>Hôpitaux SaaS</h1>
      <ul>
        <li><router-link to="/super-admin/dashboard">Tableau de bord</router-link></li>
        <li>Liste des Hôpitaux</li>
      </ul>
    </div>
    <div class="separator-breadcrumb border-top"></div>

    <b-card class="shadow-sm border-0">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="card-title mb-0 font-weight-bold text-primary">Gestion des Établissements</h4>
        <div class="d-flex">
          <b-input-group class="mr-3" size="sm">
            <b-form-input v-model="searchQuery" placeholder="Rechercher un hôpital..." @input="fetchHospitals"></b-form-input>
            <b-input-group-append>
              <b-button variant="primary"><i class="mdi mdi-magnify"></i></b-button>
            </b-input-group-append>
          </b-input-group>
          <b-button variant="success" size="sm" @click="fetchHospitals" class="d-flex align-items-center">
            <i class="mdi mdi-refresh mr-1"></i> Rafraîchir
          </b-button>
        </div>
      </div>

      <b-table
        hover
        responsive
        striped
        :items="hospitals"
        :fields="fields"
        :busy="loading"
        show-empty
        empty-text="Aucun hôpital trouvé."
      >
        <template #table-busy>
          <div class="text-center text-primary my-2">
            <b-spinner class="align-middle"></b-spinner>
            <strong>Chargement des données...</strong>
          </div>
        </template>

        <template #cell(name)="data">
          <div class="font-weight-bold">{{ data.item.name }}</div>
        </template>

        <template #cell(domain)="data">
          <span class="badge badge-light p-2 border font-weight-normal text-muted">
            <i class="mdi mdi-web mr-1"></i>{{ data.item.domain }}
          </span>
        </template>

        <template #cell(database)="data">
          <code>{{ data.item.database }}</code>
        </template>

        <template #cell(status)="data">
          <b-badge :variant="data.item.is_active ? 'success' : 'danger'" class="p-2">
            {{ data.item.is_active ? 'Actif' : 'Suspendu' }}
          </b-badge>
        </template>

        <template #cell(created_at)="data">
          {{ formatDate(data.item.created_at) }}
        </template>

        <template #cell(actions)="data">
          <b-button 
            size="sm" 
            :variant="data.item.is_active ? 'outline-danger' : 'outline-success'" 
            class="mr-2"
            @click="toggleStatus(data.item)"
            :disabled="actionLoading === data.item.id"
            v-b-tooltip.hover :title="data.item.is_active ? 'Suspendre l\'accès' : 'Réactiver l\'accès'"
          >
            <b-spinner small v-if="actionLoading === data.item.id"></b-spinner>
            <i v-else :class="data.item.is_active ? 'mdi mdi-cancel' : 'mdi mdi-check-circle'"></i>
          </b-button>
          
          <b-button 
            size="sm" 
            variant="outline-info" 
            v-b-tooltip.hover title="Voir les détails"
            @click="openDetailsModal(data.item)"
          >
            <i class="mdi mdi-eye"></i>
          </b-button>
        </template>
      </b-table>
      
      <div class="d-flex justify-content-between align-items-center mt-3">
        <span class="text-muted">Total: {{ totalRows }} hôpitaux</span>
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

    <!-- Modal de détails -->
    <b-modal id="hospital-details-modal" title="Détails de l'Hôpital" size="lg" hide-footer centered>
      <div v-if="selectedHospital">
        <b-row>
          <b-col md="6" class="mb-3">
            <h6 class="text-muted mb-1 font-weight-bold">Nom de l'établissement</h6>
            <p class="text-15">{{ selectedHospital.name }}</p>
          </b-col>
          <b-col md="6" class="mb-3">
            <h6 class="text-muted mb-1 font-weight-bold">Statut</h6>
            <b-badge :variant="selectedHospital.is_active ? 'success' : 'danger'" class="p-2">
              {{ selectedHospital.is_active ? 'Actif' : 'Suspendu' }}
            </b-badge>
          </b-col>
          <b-col md="6" class="mb-3">
            <h6 class="text-muted mb-1 font-weight-bold">Domaine</h6>
            <p class="text-15 text-primary"><i class="mdi mdi-web mr-1"></i>{{ selectedHospital.domain }}</p>
          </b-col>
          <b-col md="6" class="mb-3">
            <h6 class="text-muted mb-1 font-weight-bold">Base de données</h6>
            <p class="text-15"><code>{{ selectedHospital.database }}</code></p>
          </b-col>
          <b-col md="6" class="mb-3">
            <h6 class="text-muted mb-1 font-weight-bold">Date de création</h6>
            <p class="text-15">{{ formatDate(selectedHospital.created_at) }}</p>
          </b-col>
          <b-col md="6" class="mb-3">
            <h6 class="text-muted mb-1 font-weight-bold">Plan Actuel</h6>
            <p class="text-15">
               <b-badge variant="info" class="p-2" v-if="selectedHospital.plan">{{ selectedHospital.plan.name }}</b-badge>
               <span v-else class="text-muted">Aucun plan assigné</span>
            </p>
          </b-col>
        </b-row>
        
        <div class="mt-4 pt-3 border-top text-right">
          <b-button variant="secondary" @click="$bvModal.hide('hospital-details-modal')">Fermer</b-button>
          <b-button variant="primary" class="ml-2" disabled>
            <i class="mdi mdi-pencil mr-1"></i> Modifier le plan
          </b-button>
        </div>
      </div>
    </b-modal>
  </div>
</template>

<script>
import superAdminService from "@/_services/superAdminService";

export default {
  name: "SuperAdminHospitals",
  data() {
    return {
      hospitals: [],
      loading: true,
      actionLoading: null,
      searchQuery: "",
      currentPage: 1,
      perPage: 10,
      totalRows: 0,
      selectedHospital: null,
      fields: [
        { key: "id", label: "ID", sortable: true },
        { key: "name", label: "Nom de l'Hôpital", sortable: true },
        { key: "domain", label: "Domaine SaaS", sortable: true },
        { key: "database", label: "Base de données" },
        { key: "status", label: "Statut", class: "text-center" },
        { key: "created_at", label: "Créé le", sortable: true },
        { key: "actions", label: "Actions", class: "text-right" },
      ],
    };
  },
  mounted() {
    this.fetchHospitals();
  },
  methods: {
    async fetchHospitals() {
      this.loading = true;
      try {
        const response = await superAdminService.getHospitals({
          page: this.currentPage,
          per_page: this.perPage,
          search: this.searchQuery
        });
        
        if (response.data && response.data.data) {
          const responseData = response.data.data;
          this.hospitals = responseData.data || responseData; 
          this.totalRows = responseData.total || this.hospitals.length;
        } else {
          this.hospitals = [];
          this.totalRows = 0;
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des hôpitaux:", error);
        this.$bvToast.toast("Impossible de charger les hôpitaux.", {
          title: "Erreur",
          variant: "danger",
          solid: true,
        });
      } finally {
        this.loading = false;
      }
    },
    onPageChange(page) {
      this.currentPage = page;
      this.fetchHospitals();
    },
    formatDate(dateString) {
      if (!dateString) return "-";
      const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
      return new Date(dateString).toLocaleDateString('fr-FR', options);
    },
    openDetailsModal(hospital) {
      this.selectedHospital = hospital;
      this.$bvModal.show('hospital-details-modal');
    },
    async toggleStatus(hospital) {
      const isSuspending = hospital.is_active;
      const confirmMessage = isSuspending 
        ? `Êtes-vous sûr de vouloir suspendre l'accès pour ${hospital.name} ? Leurs utilisateurs ne pourront plus se connecter.` 
        : `Êtes-vous sûr de vouloir réactiver l'accès pour ${hospital.name} ?`;

      this.$bvModal.msgBoxConfirm(confirmMessage, {
        title: "Confirmation d'action",
        size: "md",
        buttonSize: "sm",
        okVariant: isSuspending ? "danger" : "success",
        okTitle: "Oui, confirmer",
        cancelTitle: "Annuler",
        footerClass: "p-2",
        hideHeaderClose: false,
        centered: true
      })
      .then(async value => {
        if (value) {
          this.actionLoading = hospital.id;
          try {
            if (isSuspending) {
              await superAdminService.suspendHospital(hospital.id, { reason: "Suspension par Super Admin" });
            } else {
              await superAdminService.reactivateHospital(hospital.id);
            }
            
            this.$bvToast.toast(`Le statut de ${hospital.name} a été mis à jour avec succès.`, {
              title: "Succès",
              variant: "success",
              solid: true,
            });
            this.fetchHospitals(); // Refresh list
          } catch (error) {
             console.error("Erreur lors de la mise à jour:", error);
             this.$bvToast.toast(error.response?.data?.message || "Une erreur est survenue lors de la mise à jour du statut.", {
              title: "Erreur",
              variant: "danger",
              solid: true,
            });
          } finally {
            this.actionLoading = null;
          }
        }
      })
      .catch(err => {
        // Modal cancelled
      });
    }
  }
};
</script>

<style scoped>
.breadcrumb {
  background: transparent;
  padding-left: 0;
}
.b-table >>> th {
  background-color: #f8f9fa;
  border-top: none;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
  color: #6c757d;
}
.b-table >>> td {
  vertical-align: middle;
}
</style>
