<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card">
          <div class="card-body">
            <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
              Nouvelle demande de congé / absence
            </h3>

            <form @submit.prevent="submit">
              <div class="row">
                <div class="col-md-4">
                  <div class="form-group">
                    <label>Type <span style="color: red">*</span></label>
                    <div class="input-group">
                      <select
                        v-model="form.type_vacations_id"
                        class="form-control"
                        required
                      >
                        <option value="" disabled>Sélectionner</option>
                        <option v-for="t in types" :key="t.uuid" :value="t.uuid">
                          {{ t.name }}
                        </option>
                      </select>
                      <div class="input-group-append">
                        <button
                          type="button"
                          class="btn btn-outline-primary"
                          title="Ajouter un type de congé / absence"
                          @click="openAddTypeModal"
                        >
                          <i class="mdi mdi-plus"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-group">
                    <label>Statut</label>
                    <select v-model="form.status" class="form-control" required>
                      <option value="" disabled>Sélectionner</option>
                      <option value="pending" selected>En attente</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="form-group">
                    <label>Date début <span style="color: red">*</span></label>
                    <input
                      v-model="form.start_date"
                      type="date"
                      class="form-control"
                      required
                      :max="form.end_date || ''"
                    />
                    <small
                      class="form-text text-muted"
                      v-if="
                        form.start_date &&
                        form.end_date &&
                        form.start_date > form.end_date
                      "
                      style="color: red"
                    >
                      ⚠️ La date de début doit être antérieure à la date de fin
                    </small>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group">
                    <label>Date fin <span style="color: red">*</span></label>
                    <input
                      v-model="form.end_date"
                      type="date"
                      class="form-control"
                      required
                      :min="form.start_date"
                    />
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label>Note</label>
                <textarea
                  v-model="form.note"
                  class="form-control"
                  rows="3"
                ></textarea>
              </div>

              <div class="d-flex gap-2">
                <button
                  class="btn btn-primary "
                  style="background-color: #011c61 !important; border-color: #011c61 !important;"
                  type="submit"
                  :disabled="loading"
                >
                  {{ loading ? "Envoi..." : "Envoyer" }}
                </button>
                <router-link class="btn btn-light" to="/grh/vacations"
                  >Annuler</router-link
                >
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal : Ajouter un type de congé / absence -->
    <b-modal
      v-model="showTypeModal"
      title="Nouveau type de congé / absence"
      hide-footer
      @hidden="closeAddTypeModal"
    >
      <form @submit.prevent="addType">
        <div class="form-group">
          <label>Code <span class="text-danger">*</span></label>
          <input
            v-model="newType.code"
            type="text"
            class="form-control"
            placeholder="ex. RTT"
            maxlength="255"
            required
          />
        </div>
        <div class="form-group">
          <label>Libellé <span class="text-danger">*</span></label>
          <input
            v-model="newType.libelle"
            type="text"
            class="form-control"
            placeholder="ex. Réduction du temps de travail"
            maxlength="255"
            required
          />
        </div>
        <div class="form-group">
          <label>Exiger un justificatif (certificat) <span class="text-danger">*</span></label>
          <select v-model="newType.require_certify" class="form-control" required>
            <option value="0">Non</option>
            <option value="1">Oui</option>
          </select>
        </div>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-light" @click="closeAddTypeModal">
            Annuler
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            style="background-color: #011c61 !important; border-color: #011c61 !important;"
            :disabled="addingType"
          >
            {{ addingType ? "Création..." : "Créer le type" }}
          </button>
        </div>
      </form>
    </b-modal>
  </section>
</template>

<script>
import { vacationService, typeVacationService } from "@/_services";

export default {
  name: "VacationCreate",
  data() {
    return {
      today: new Date().toISOString().split("T")[0],
      loading: false,
      types: [],
      form: {
        users_id: "",
        type_vacations_id: "",
        start_date: "",
        end_date: "",
        status: "pending",
        note: "",
      },
      showTypeModal: false,
      addingType: false,
      newType: {
        code: "",
        libelle: "",
        require_certify: "0",
      },
    };
  },
  mounted() {
    this.loadTypes();
    this.setCurrentUser();
  },
  methods: {
    async loadTypes(extraParams = {}) {
      try {
        const params = { per_page: 100, ...extraParams };
        const res = await typeVacationService.getAllTypeVacations(params);
        this.types = res && res.data && res.data.data ? res.data.data : [];
      } catch (e) {
        console.error(e);
      }
    },
    openAddTypeModal() {
      this.newType = { code: "", libelle: "", require_certify: "0" };
      this.showTypeModal = true;
    },
    closeAddTypeModal() {
      this.showTypeModal = false;
      this.newType = { code: "", libelle: "", require_certify: "0" };
    },
    async addType() {
      if (!this.newType.code || !this.newType.libelle) return;
      this.addingType = true;
      try {
        const res = await typeVacationService.createTypeVacation({
          code: this.newType.code.trim(),
          libelle: this.newType.libelle.trim(),
          require_certify: this.newType.require_certify,
        });
        const created = res?.data?.data ?? res?.data;
        const uuid = created?.uuid;
        const name = created?.name ?? this.newType.libelle.trim();
        this.$toast.success("Type de congé créé");
        if (uuid) {
          this.form.type_vacations_id = uuid;
        }
        await this.loadTypes({ _: Date.now() });
        if (uuid && !this.types.some((t) => t.uuid === uuid)) {
          this.types.push({ uuid, name: name ?? this.newType.libelle.trim() });
        }
        this.closeAddTypeModal();
      } catch (e) {
        console.error(e);
        this.$toast.error(e?.response?.data?.message || "Erreur lors de la création du type");
      } finally {
        this.addingType = false;
      }
    },
    setCurrentUser() {
      try {
        const raw = localStorage.getItem("user");
        if (!raw) return;
        const user = JSON.parse(raw);
        // On suppose que l'UUID de l'utilisateur est stocké dans user.uuid
        if (user && user.uuid) {
          this.form.users_id = user.uuid;
        }
      } catch (e) {
        console.error(
          "Impossible de récupérer l'utilisateur connecté pour la demande de congé",
          e,
        );
      }
    },
    async submit() {
      // Validation des dates
      if (this.form.start_date && this.form.start_date < this.today) {
        this.$toast.error("La date de début ne peut pas être dans le passé");
        return;
      }
      if (
        this.form.start_date &&
        this.form.end_date &&
        this.form.start_date > this.form.end_date
      ) {
        this.$toast.error(
          "La date de début doit être antérieure à la date de fin",
        );
        return;
      }

      this.loading = true;
      try {
        await vacationService.createVacation(this.form);
        this.$toast.success("Demande envoyée");
        this.$router.push("/grh/vacations");
      } catch (e) {
        console.error(e);
        this.$toast.error("Erreur création demande");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
