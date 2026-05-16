<template>
  <div class="main-content">
    <div class="breadcrumb">
      <h1>Plans & Tarifs</h1>
      <ul>
        <li><router-link to="/super-admin/dashboard">Tableau de bord</router-link></li>
        <li>Catalogue SaaS</li>
      </ul>
    </div>
    <div class="separator-breadcrumb border-top"></div>

    <b-card class="shadow-sm border-0">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="card-title mb-0 font-weight-bold text-primary">Gestion des Abonnements</h4>
        <div class="d-flex">
          <b-button variant="primary" size="sm" @click="openPlanModal()" class="d-flex align-items-center font-weight-bold px-3">
            <i class="mdi mdi-plus mr-1"></i> Créer un Plan
          </b-button>
          <b-button variant="success" size="sm" @click="fetchPlans" class="d-flex align-items-center ml-2">
            <i class="mdi mdi-refresh"></i>
          </b-button>
        </div>
      </div>

      <b-table
        hover
        responsive
        striped
        :items="plans"
        :fields="fields"
        :busy="loading"
        show-empty
        empty-text="Aucun plan d'abonnement trouvé."
      >
        <template #table-busy>
          <div class="text-center text-primary my-2">
            <b-spinner class="align-middle"></b-spinner>
            <strong>Chargement des plans...</strong>
          </div>
        </template>

        <template #cell(name)="data">
          <div class="font-weight-bold text-15">{{ data.item.name }}</div>
          <small class="text-muted">{{ data.item.description ? data.item.description.substring(0, 50) + '...' : 'Aucune description' }}</small>
        </template>

        <template #cell(price)="data">
          <span class="font-weight-bold text-success">{{ formatPrice(data.item.price) }}</span> / 
          <span class="text-muted text-capitalize">{{ data.item.billing_cycle || 'Mois' }}</span>
        </template>

        <template #cell(limits)="data">
          <div class="d-flex flex-column" style="font-size: 0.8rem;">
            <span><i class="mdi mdi-account-group text-primary mr-1"></i> {{ data.item.max_users || 'Illimité' }} Utlisateurs</span>
            <span><i class="mdi mdi-database text-info mr-1"></i> {{ data.item.max_storage_gb || 'Illimité' }} Go Stockage</span>
          </div>
        </template>

        <template #cell(status)="data">
          <b-badge :variant="data.item.is_active ? 'success' : 'secondary'" class="p-2">
            {{ data.item.is_active ? 'Actif' : 'Inactif' }}
          </b-badge>
        </template>

        <template #cell(actions)="data">
          <b-button size="sm" variant="outline-info" class="mr-2" @click="openPlanModal(data.item)" v-b-tooltip.hover title="Modifier le plan">
            <i class="mdi mdi-pencil"></i>
          </b-button>
          
          <b-button size="sm" variant="outline-danger" @click="deletePlan(data.item)" v-b-tooltip.hover title="Supprimer">
            <i class="mdi mdi-trash-can"></i>
          </b-button>
        </template>
      </b-table>
    </b-card>

    <!-- Modal Formulaire Plan -->
    <b-modal id="plan-form-modal" :title="isEditMode ? 'Modifier le Plan' : 'Créer un Plan'" size="md" hide-footer centered>
      <b-form @submit.prevent="savePlan">
        <b-form-group label="Nom du Plan *" label-for="plan-name">
          <b-form-input id="plan-name" v-model="form.name" required placeholder="Ex: Starter, Pro, Enterprise..."></b-form-input>
        </b-form-group>

        <b-row>
          <b-col md="6">
            <b-form-group label="Prix *" label-for="plan-price">
              <b-form-input id="plan-price" type="number" step="0.01" v-model="form.price" required></b-form-input>
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Cycle de facturation *" label-for="plan-cycle">
              <b-form-select id="plan-cycle" v-model="form.billing_cycle" :options="cycleOptions" required></b-form-select>
            </b-form-group>
          </b-col>
        </b-row>

        <b-row>
          <b-col md="6">
            <b-form-group label="Utilisateurs max" label-for="plan-users">
              <b-form-input id="plan-users" type="number" v-model="form.max_users" placeholder="Laissez vide pour illimité"></b-form-input>
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Stockage max (Go)" label-for="plan-storage">
              <b-form-input id="plan-storage" type="number" v-model="form.max_storage_gb" placeholder="Laissez vide pour illimité"></b-form-input>
            </b-form-group>
          </b-col>
        </b-row>

        <b-form-group label="Description" label-for="plan-desc">
          <b-form-textarea id="plan-desc" v-model="form.description" rows="3"></b-form-textarea>
        </b-form-group>

        <b-form-checkbox v-model="form.is_active" switch size="lg" class="mb-4">
          Plan Actif (Visible aux établissements)
        </b-form-checkbox>

        <div class="text-right border-top pt-3">
          <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('plan-form-modal')">Annuler</b-button>
          <b-button type="submit" variant="primary" :disabled="saving">
            <b-spinner small v-if="saving" class="mr-1"></b-spinner>
            {{ isEditMode ? 'Mettre à jour' : 'Créer' }}
          </b-button>
        </div>
      </b-form>
    </b-modal>
  </div>
</template>

<script>
import superAdminService from "@/_services/superAdminService";

export default {
  name: "SuperAdminPlans",
  data() {
    return {
      plans: [],
      loading: true,
      saving: false,
      isEditMode: false,
      cycleOptions: [
        { value: 'monthly', text: 'Mensuel' },
        { value: 'yearly', text: 'Annuel' }
      ],
      form: {
        id: null,
        name: "",
        description: "",
        price: 0,
        billing_cycle: "monthly",
        max_users: null,
        max_storage_gb: null,
        is_active: true
      },
      fields: [
        { key: "name", label: "Plan", sortable: true },
        { key: "price", label: "Tarification", sortable: true },
        { key: "limits", label: "Limites" },
        { key: "status", label: "Statut", class: "text-center" },
        { key: "actions", label: "Actions", class: "text-right" },
      ],
    };
  },
  mounted() {
    this.fetchPlans();
  },
  methods: {
    async fetchPlans() {
      this.loading = true;
      try {
        const response = await superAdminService.getPlans();
        this.plans = response.data?.data || response.data || [];
      } catch (error) {
        console.error("Erreur récupération plans:", error);
        this.$bvToast.toast("Erreur de chargement des plans", { variant: "danger", solid: true });
      } finally {
        this.loading = false;
      }
    },
    formatPrice(value) {
      if (!value) return "0 XOF";
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(value);
    },
    openPlanModal(plan = null) {
      if (plan) {
        this.isEditMode = true;
        this.form = { ...plan };
      } else {
        this.isEditMode = false;
        this.form = {
          id: null, name: "", description: "", price: 0, billing_cycle: "monthly",
          max_users: null, max_storage_gb: null, is_active: true
        };
      }
      this.$bvModal.show('plan-form-modal');
    },
    async savePlan() {
      this.saving = true;
      try {
        if (this.isEditMode) {
          await superAdminService.updatePlan(this.form.id, this.form);
          this.$bvToast.toast("Plan mis à jour avec succès", { variant: "success", solid: true });
        } else {
          await superAdminService.createPlan(this.form);
          this.$bvToast.toast("Plan créé avec succès", { variant: "success", solid: true });
        }
        this.$bvModal.hide('plan-form-modal');
        this.fetchPlans();
      } catch (error) {
        console.error("Erreur sauvegarde plan:", error);
        this.$bvToast.toast(error.response?.data?.message || "Erreur lors de l'enregistrement", { variant: "danger", solid: true });
      } finally {
        this.saving = false;
      }
    },
    async deletePlan(plan) {
      const confirm = await this.$bvModal.msgBoxConfirm(`Êtes-vous sûr de vouloir supprimer le plan "${plan.name}" ?`, {
        title: "Confirmation de suppression", okVariant: "danger", okTitle: "Supprimer", cancelTitle: "Annuler", centered: true
      });
      
      if (confirm) {
        try {
          await superAdminService.deletePlan(plan.id);
          this.$bvToast.toast("Plan supprimé", { variant: "success", solid: true });
          this.fetchPlans();
        } catch (error) {
          this.$bvToast.toast("Impossible de supprimer ce plan (potentiellement utilisé par des hôpitaux)", { variant: "danger", solid: true });
        }
      }
    }
  }
};
</script>

<style scoped>
.breadcrumb { background: transparent; padding-left: 0; }
.b-table >>> th { background-color: #f8f9fa; border-top: none; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px; color: #6c757d; }
.b-table >>> td { vertical-align: middle; }
</style>
