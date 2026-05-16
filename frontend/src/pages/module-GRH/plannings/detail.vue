<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Détail du planning
        </h3>
        <div class="card">
          <div class="card-body">
            <div v-if="loading" class="text-center py-4">Chargement...</div>

            <div v-else>
              <div class="row mb-3">
                <div class="col-md-6">
                  <p>
                    <b>Période:</b> {{ formatDate(planning.start_date) }} -
                    {{ formatDate(planning.end_date) }}
                  </p>
                  <p><b>Type:</b> {{ planning.period_type }}</p>
                  <p>
                    <b>Statut:</b>
                    <span :class="statusClass(planning.status)">{{
                      planning.status
                    }}</span>
                  </p>
                </div>
                <div class="col-md-6">
                  <p>
                    <b>Employé visé (défaut):</b>
                    <span v-if="planning.employer"
                      >{{ planning.employer.last_name }}
                      {{ planning.employer.first_name }}</span
                    ><span v-else>-</span>
                  </p>
                  <p>
                    <b>Service (défaut):</b>
                    <span v-if="planning.service">{{
                      planning.service.name
                    }}</span
                    ><span v-else>-</span>
                  </p>
                </div>
              </div>

              <div class="mb-3" v-if="planning.notes">
                <p><b>Notes:</b></p>
                <div class="p-2 border rounded">{{ planning.notes }}</div>
              </div>

              <div class="d-flex gap-2 mb-3">
                <button
                  v-if="planning.status === 'draft'"
                  class="btn btn-primary btn-sm"
                  style="background-color: #011c61 !important; border-color: #011c61 !important;"
                  @click="publish"
                  :disabled="actionLoading"
                >
                  {{ actionLoading ? "..." : "Publier" }}
                </button>
                <router-link class="btn btn-light btn-sm" to="/grh/plannings"
                  >Retour</router-link
                >
              </div>

              <hr />

              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h5 class="mb-0">
                  Créneaux horaires de travail (Garde / Rotation)
                </h5>
                <button
                  v-if="planning.status === 'draft'"
                  class="btn btn-primary btn-sm"
                  @click="showShiftModal = true"
                >
                  + Ajouter un créneau horaire de travail
                </button>
              </div>

              <div class="custom-modal-overlay" v-if="showShiftModal">
                <div class="custom-modal">
                  <div class="modal-header">
                    <h5 class="modal-title">
                      Ajouter un créneau horaire de travail
                    </h5>
                    <button
                      type="button"
                      class="close"
                      @click="showShiftModal = false"
                    >
                      <span>&times;</span>
                    </button>
                  </div>
                  <div class="modal-body">
                    <form @submit.prevent="submitShift">
                      <div class="form-group">
                        <label>Employé</label>
                        <select
                          v-model="newShift.employer_uuid"
                          class="form-control"
                          required
                        >
                          <option :value="null" disabled>
                            Sélectionnez un employé
                          </option>
                          <option
                            v-for="e in employers"
                            :key="e.uuid"
                            :value="e.uuid"
                          >
                            {{ e.last_name }} {{ e.first_name }}
                          </option>
                        </select>
                      </div>
                      <div class="form-group">
                        <label>Date du créneau horaire</label>
                        <input
                          type="date"
                          class="form-control"
                          v-model="newShift.shift_date"
                          :min="planning.start_date"
                          :max="planning.end_date"
                          required
                        />
                      </div>
                      <div class="row">
                        <div class="col-md-6 form-group">
                          <label>Heure de début</label>
                          <input
                            type="time"
                            class="form-control"
                            v-model="newShift.start_time"
                            required
                          />
                        </div>
                        <div class="col-md-6 form-group">
                          <label>Heure de fin</label>
                          <input
                            type="time"
                            class="form-control"
                            v-model="newShift.end_time"
                            required
                          />
                        </div>
                      </div>
                      <div class="row">
                        <div class="col-md-6 form-group">
                          <label>Type de créneau horaire</label>
                          <select
                            v-model="newShift.shift_type"
                            class="form-control"
                            required
                          >
                            <option value="normal">Normal</option>
                            <option value="guard">Garde</option>
                            <option value="on_call">Astreinte</option>
                            <option value="overtime">Heures sup.</option>
                          </select>
                        </div>
                        <div class="col-md-6 form-group">
                          <label>Rotation</label>
                          <select
                            v-model="newShift.rotation_type"
                            class="form-control"
                          >
                            <option :value="null">Aucune</option>
                            <option value="morning">Matin</option>
                            <option value="afternoon">Après-midi</option>
                            <option value="night">Nuit</option>
                          </select>
                        </div>
                      </div>
                      <button
                        type="submit"
                        class="btn btn-primary mt-3 w-100"
                        style="background-color: #011c61 !important; border-color: #011c61 !important;"
                        :disabled="submittingShift"
                      >
                        {{ submittingShift ? "Ajout..." : "Ajouter" }}
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              <div class="table-responsive">
                <table class="table table-bordered table-hover">
                  <thead>
                    <tr style="background-color: rgb(216, 218, 216)">
                      <th>Date</th>
                      <th>Employé</th>
                      <th>Heures</th>
                      <th>Type</th>
                      <th>Législation</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="s in planning.shifts || []"
                      :key="s.uuid"
                      :class="{
                        'table-warning':
                          !s.respects_legal_duration || !s.respects_rest_period,
                      }"
                    >
                      <td>{{ formatDate(s.shift_date) }}</td>
                      <td>
                        <span v-if="s.employer"
                          >{{ s.employer.last_name }}
                          {{ s.employer.first_name }}</span
                        ><span v-else>-</span>
                      </td>
                      <td>
                        {{ String(s.start_time).substring(0, 5) }} -
                        {{ String(s.end_time).substring(0, 5) }}
                      </td>
                      <td>
                        <span class="badge badge-info">{{ s.shift_type }}</span>
                        <span
                          v-if="s.rotation_type"
                          class="badge badge-secondary ml-1"
                          >{{ s.rotation_type }}</span
                        >
                      </td>
                      <td>
                        <span
                          v-if="
                            s.respects_legal_duration && s.respects_rest_period
                          "
                          class="text-primary"
                        >
                          <i class="mdi mdi-check-circle"></i> Conforme
                        </span>
                        <div v-else class="text-danger small">
                          <div v-if="!s.respects_rest_period">
                            <i class="mdi mdi-alert"></i> Repos min (11h) non
                            respecté
                          </div>
                          <div v-if="!s.respects_legal_duration">
                            <i class="mdi mdi-alert"></i> Max heures/semaine
                            dépassé
                          </div>
                        </div>
                      </td>
                      <td>
                        <button
                          v-if="planning.status === 'draft'"
                          class="btn btn-danger btn-sm px-2 py-1"
                          @click="removeShift(s.uuid)"
                        >
                          <i class="mdi mdi-delete"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="!planning.shifts || planning.shifts.length === 0">
                      <td colspan="6" class="text-center">
                        Aucun shift pour ce planning. Ajoutez-en un !
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { planningService, employerService } from "@/_services";

export default {
  name: "PlanningDetail",
  props: ["uuid"],
  data() {
    return {
      loading: false,
      actionLoading: false,
      planning: {},
      employers: [],
      showShiftModal: false,
      submittingShift: false,
      newShift: {
        employer_uuid: null,
        shift_date: "",
        start_time: "",
        end_time: "",
        shift_type: "normal",
        rotation_type: null,
      },
    };
  },
  mounted() {
    this.load();
    this.loadEmployers();
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        const res = await planningService.getWorkSchedule(this.uuid);
        const data = res && res.data && res.data.data ? res.data.data : {};
        this.$set(this, "planning", data);
      } catch (e) {
        console.error(e);
        this.$toast.error("Erreur chargement planning");
      } finally {
        this.loading = false;
      }
    },
    async loadEmployers() {
      try {
        const res = await employerService.getAllEmployers();
        this.employers = res && res.data && res.data.data ? res.data.data : [];
      } catch (e) {
        console.error(e);
      }
    },
    async submitShift() {
      this.submittingShift = true;
      try {
        const res = await planningService.addShift(this.uuid, this.newShift);
        // Utiliser directement la réponse qui contient le planning rafraichi avec les shifts
        const updatedPlanning =
          res && res.data && res.data.data ? res.data.data : null;
        if (updatedPlanning) {
          this.$set(this, "planning", updatedPlanning);
        } else {
          await this.load();
        }
        this.$toast.success("Créneau horaire ajouté !");
        this.showShiftModal = false;
        // Re-init form
        this.newShift = {
          employer_uuid: null,
          shift_date: "",
          start_time: "",
          end_time: "",
          shift_type: "normal",
          rotation_type: null,
        };
      } catch (e) {
        console.error(e);
        this.$toast.error("Erreur ajout créneau horaire");
      } finally {
        this.submittingShift = false;
      }
    },
    async removeShift(shiftUuid) {
      if (!confirm("Supprimer ce créneau horaire ?")) return;
      try {
        const res = await planningService.removeShift(this.uuid, shiftUuid);
        const updatedPlanning =
          res && res.data && res.data.data ? res.data.data : null;
        if (updatedPlanning) {
          this.$set(this, "planning", updatedPlanning);
        } else {
          await this.load();
        }
        this.$toast.success("Créneau horaire supprimé");
      } catch (e) {
        console.error(e);
        this.$toast.error("Erreur suppression créneau horaire");
      }
    },
    async publish() {
      if (!confirm("Publier ce planning ? Vous ne pourrez plus le modifier."))
        return;
      this.actionLoading = true;
      try {
        const res = await planningService.publishWorkSchedule(this.uuid);
        const updatedPlanning =
          res && res.data && res.data.data ? res.data.data : null;
        if (updatedPlanning) {
          this.$set(this, "planning", updatedPlanning);
        } else {
          await this.load();
        }
        this.$toast.success("Planning publié");
      } catch (e) {
        console.error(e);
        if (e.response && e.response.status === 422) {
          const msg =
            (e.response.data && e.response.data.message) ||
            "Impossible de publier ce planning.";
          this.$toast.error(msg);
        } else {
          this.$toast.error("Erreur publication");
        }
      } finally {
        this.actionLoading = false;
      }
    },
    formatDate(d) {
      if (!d) return "-";
      return new Date(d).toLocaleDateString("fr-FR");
    },
    statusClass(status) {
      const map = {
        draft: "badge badge-warning",
        published: "badge badge-primary",
        archived: "badge badge-secondary",
      };
      return map[status] || "badge badge-info";
    },
  },
};
</script>

<style scoped>
.custom-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}
.custom-modal {
  background: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}
.modal-header {
  display: flex;
  justify-content: space-between;
  padding: 15px;
  border-bottom: 1px solid #ddd;
}
.modal-body {
  padding: 15px;
}
.close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
}
</style>
