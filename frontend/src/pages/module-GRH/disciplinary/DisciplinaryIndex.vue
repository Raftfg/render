<!-- disciplinary module index -->
<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Gestion Disciplinaire
        </h3>
        <div class="card">
          <div class="card-body">
            <div class="input-group input-group-sm mb-3 w-100">
              <button
                class="btn btn-primary mr-2"
                style="background-color: #011c61 !important; border-color: #011c61 !important; color: white !important;"
                type="button"
                @click="$bvModal.show('modal-create-sanction')"
              >
                Nouvelle sanction
              </button>
              &nbsp;&nbsp;
              <input
                @input="load()"
                type="text"
                v-model="q"
                class="form-control rounded-pill py-3"
                placeholder="Rechercher une sanction (employé, type) ..."
                aria-label=""
              />
            </div>

            <div class="table-responsive" style="min-height: 200px">
              <div v-if="loading" class="skeleton-loader">
                <div class="skeleton-row" v-for="i in 5" :key="i"></div>
              </div>
              <table
                v-else
                id="order-listing"
                ref="myTable"
                class="table table-bordered table-hover"
              >
                <thead>
                  <tr style="background-color: #011c61; color: white">
                    <th>#</th>
                    <th>Employé</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Statut</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(s, i) in sanctions" :key="s.uuid">
                    <td>{{ i + 1 }}</td>
                    <td style="font-weight: bold">
                      <span v-if="s.employer">
                        {{ s.employer.last_name }} {{ s.employer.first_name }}
                      </span>
                      <span v-else>-</span>
                    </td>
                    <td>
                      <b-badge :variant="typeVariant(s.type)">{{ labelType(s.type) }}</b-badge>
                    </td>
                    <td>{{ formatDate(s.date) }}</td>
                    <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                      {{ s.description }}
                    </td>
                    <td>
                      <span :class="statusClass(s.status)">{{ labelStatus(s.status) }}</span>
                    </td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          style="padding: 0px 10px"
                          class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          &nbsp;
                          <i class="fa fa-tasks" aria-hidden="true"></i> &nbsp;
                        </button>
                        <div class="dropdown-menu action-button-div" style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">
                           <a @click="viewDetail(s.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="mdi mdi-eye menu-icon"></i>Détail
                          </a>
                          <hr class="m-1" />
                          <a @click="supprimer(s.uuid)" class="dropdown-item text-danger" style="cursor: pointer;">
                            <i class="mdi mdi-delete menu-icon"></i>Supprimer
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="!loading && sanctions.length === 0" class="text-center p-4">
                <p class="text-muted">Aucune sanction trouvée.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Create -->
    <b-modal id="modal-create-sanction" title="Enregistrer une sanction" hide-footer centered size="lg">
      <b-form @submit.prevent="saveSanction">
        <b-row>
          <b-col md="6">
            <b-form-group label="Employé *">
              <b-form-select
                v-model="form.employer_id"
                :options="employersOptions"
                required
              ></b-form-select>
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Type de sanction *">
              <b-form-select v-model="form.type" :options="types" required></b-form-select>
            </b-form-group>
          </b-col>
        </b-row>

        <b-row>
          <b-col md="6">
            <b-form-group label="Date *">
              <b-form-input type="date" v-model="form.date" required></b-form-input>
            </b-form-group>
          </b-col>
        </b-row>

        <b-form-group label="Description des faits *">
          <b-form-textarea v-model="form.description" rows="3" required placeholder="Détaillez les faits reprochés..."></b-form-textarea>
        </b-form-group>

        <b-form-group label="Conséquence / Décision">
          <b-form-textarea v-model="form.consequence" rows="2" placeholder="Ex: Mise à pied de 3 jours, Retenue sur salaire..."></b-form-textarea>
        </b-form-group>

        <div class="d-flex justify-content-end mt-4">
          <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-create-sanction')">Annuler</b-button>
          <b-button type="submit" variant="primary" :disabled="saving" style="background-color: #011c61; border-color: #011c61;">
            <b-spinner small v-if="saving" class="mr-1"></b-spinner>
            Enregistrer
          </b-button>
        </div>
      </b-form>
    </b-modal>

    <!-- Modal Detail (Simplified) -->
    <b-modal id="modal-detail-sanction" title="Détail de la sanction" ok-only centered size="md">
      <div v-if="selectedSanction">
        <p><strong>Employé:</strong> {{ selectedSanction.employer ? selectedSanction.employer.first_name + ' ' + selectedSanction.employer.last_name : '-' }}</p>
        <p><strong>Type:</strong> {{ labelType(selectedSanction.type) }}</p>
        <p><strong>Date:</strong> {{ formatDate(selectedSanction.date) }}</p>
        <hr />
        <p><strong>Faits:</strong></p>
        <p class="text-muted">{{ selectedSanction.description }}</p>
        <hr />
        <p><strong>Décision:</strong></p>
        <p class="text-primary font-weight-bold">{{ selectedSanction.consequence || 'Aucune conséquence spécifiée' }}</p>
      </div>
    </b-modal>

  </section>
</template>

<script>
import $ from "jquery";
import "datatables.net-bs4";
import { disciplinaryService, employerService } from "@/_services";
import { useToast } from "vue-toastification";

export default {
  name: "DisciplinaryIndex",
  components: { },
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      loading: false,
      saving: false,
      q: "",
      sanctions: [],
      employers: [],
      table: null,
      selectedSanction: null,
      form: {
        employer_id: null,
        type: "avertissement_verbal",
        date: new Date().toISOString().substr(0, 10),
        description: "",
        consequence: ""
      },
      types: [
        { value: 'avertissement_verbal', text: 'Avertissement Verbal' },
        { value: 'avertissement_ecrit', text: 'Avertissement Écrit' },
        { value: 'blame', text: 'Blâme' },
        { value: 'mise_a_pied', text: 'Mise à pied' },
        { value: 'licenciement', text: 'Licenciement' },
        { value: 'autre', text: 'Autre' }
      ]
    };
  },
  mounted() {
    this.load();
    this.fetchEmployers();
  },
  methods: {
    async fetchEmployers() {
      try {
        const res = await employerService.getAllEmployers({ per_page: 1000 });
        this.employers = res.data.data || [];
      } catch (e) {
        console.error(e);
      }
    },
    async load(extraParams = {}) {
      if (this.$refs.myTable && $.fn.DataTable.isDataTable(this.$refs.myTable)) {
        $(this.$refs.myTable).DataTable().destroy();
        this.table = null;
      }
      this.loading = true;
      try {
        const params = { _: Date.now(), ...extraParams };
        if (this.q) params.q = this.q;
        const res = await disciplinaryService.getAllSanctions(params);
        this.sanctions = res.data.data || [];
        
        this.$nextTick(() => {
          if (this.$refs.myTable && !$.fn.DataTable.isDataTable(this.$refs.myTable)) {
            this.table = $(this.$refs.myTable).DataTable({
              pageLength: 10,
              language: {
                search: "Filtrer :",
                lengthMenu: "Afficher _MENU_ éléments",
                info: "Affichage de _START_ à _END_ sur _TOTAL_ éléments",
                paginate: { first: "Premier", last: "Dernier", next: "Suivant", previous: "Précédent" }
              }
            });
          }
        });
      } catch (e) {
        this.toast.error("Erreur chargement sanctions");
      } finally {
        this.loading = false;
      }
    },
    async saveSanction() {
      this.saving = true;
      try {
        await disciplinaryService.addSanction(this.form);
        this.toast.success("Sanction enregistrée");
        this.$bvModal.hide('modal-create-sanction');
        this.resetForm();
        this.load();
      } catch (e) {
        this.toast.error("Erreur lors de l'enregistrement");
      } finally {
        this.saving = false;
      }
    },
    async supprimer(uuid) {
      if (!confirm("Supprimer cette sanction ?")) return;
      try {
        await disciplinaryService.deleteSanction(uuid);
        this.toast.success("Sanction supprimée");
        this.load();
      } catch (e) {
        this.toast.error("Erreur suppression");
      }
    },
    viewDetail(uuid) {
      this.selectedSanction = this.sanctions.find(s => s.uuid === uuid);
      this.$bvModal.show('modal-detail-sanction');
    },
    resetForm() {
      this.form = {
        employer_id: null,
        type: "avertissement_verbal",
        date: new Date().toISOString().substr(0, 10),
        description: "",
        consequence: ""
      };
    },
    formatDate(d) {
      if (!d) return "-";
      return new Date(d).toLocaleDateString("fr-FR");
    },
    labelType(t) {
      const found = this.types.find(x => x.value === t);
      return found ? found.text : t;
    },
    typeVariant(t) {
      if (t === 'licenciement') return 'danger';
      if (t === 'mise_a_pied' || t === 'blame') return 'warning';
      return 'secondary';
    },
    statusClass(status) {
      if (status === 'active') return 'badge badge-danger';
      if (status === 'revoked') return 'badge badge-success';
      return 'badge badge-secondary';
    },
    labelStatus(s) {
      const map = { active: 'Active', appealed: 'En appel', revoked: 'Révoquée' };
      return map[s] || s;
    }
  },
  computed: {
    employersOptions() {
      return [
        { value: null, text: 'Choisir un employé' },
        ...this.employers.map(e => ({
          value: e.uuid,
          text: `${e.last_name} ${e.first_name}`
        }))
      ];
    }
  }
};
</script>

<style scoped>
.skeleton-loader { display: flex; flex-direction: column; gap: 10px; padding: 10px; }
.skeleton-row { height: 40px; background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); background-size: 200% 100%; animation: loading 1.5s infinite; border-radius: 4px; }
@keyframes loading { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
</style>
