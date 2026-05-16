<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card">
          <div class="card-body">
            <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
              Modifier la formation
            </h3>

            <form v-if="!loadingFetch" @submit.prevent="submit">
              <div class="row">
                <div class="col-md-6">
                  <div class="form-group">
                    <label>Titre <span style="color: red">*</span></label>
                    <input v-model="form.title" class="form-control" required />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group">
                    <label>Lieu</label>
                    <input v-model="form.place" class="form-control" />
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
                    />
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
                <label>Lien vers un document (optionnel)</label>
                <input
                  v-model="form.document_link"
                  class="form-control"
                  placeholder="ex. support de cours, attestation ou PDF (https://...)"
                  type="url"
                />
                <small class="form-text text-muted">URL vers un support, une attestation ou tout document lié à la formation.</small>
              </div>

              <div class="d-flex gap-2">
                <button
                  class="btn btn-primary"
                  style="background-color: #011c61 !important; border-color: #011c61 !important;"
                  type="submit"
                  :disabled="loading"
                >
                  {{ loading ? "Enregistrement..." : "Enregistrer" }}
                </button>
                <router-link class="btn btn-light" to="/grh/formations">
                  Annuler
                </router-link>
              </div>
            </form>
            <div v-else class="text-center py-4">
              <span class="text-muted">Chargement...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { formationService } from "@/_services";

export default {
  name: "FormationUpdate",
  props: {
    uuid: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      loading: false,
      loadingFetch: true,
      form: {
        title: "",
        start_date: "",
        end_date: "",
        place: "",
        document_link: "",
      },
    };
  },
  mounted() {
    this.loadFormation();
  },
  methods: {
    async loadFormation() {
      this.loadingFetch = true;
      try {
        const res = await formationService.getFormation(this.uuid);
        const data = res?.data?.data ?? res?.data ?? {};
        this.form.title = data.title ?? "";
        this.form.start_date = data.start_date ? data.start_date.split("T")[0] : "";
        this.form.end_date = data.end_date ? data.end_date.split("T")[0] : "";
        this.form.place = data.place ?? "";
        this.form.document_link = data.document_link ?? "";
      } catch (e) {
        console.error(e);
        this.$toast.error("Erreur chargement de la formation");
        this.$router.push("/grh/formations");
      } finally {
        this.loadingFetch = false;
      }
    },
    async submit() {
      if (
        this.form.start_date &&
        this.form.end_date &&
        this.form.start_date > this.form.end_date
      ) {
        this.$toast.error(
          "La date de fin doit être supérieure ou égale au début.",
        );
        return;
      }
      this.loading = true;
      try {
        await formationService.updateFormation(this.uuid, this.form);
        this.$toast.success("Formation mise à jour");
        this.$router.push("/grh/formations");
      } catch (e) {
        console.error(e);
        this.$toast.error("Erreur mise à jour formation");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
