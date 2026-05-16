<template>
  <section class="container-scroller patients-dme-page">
    <div class="row">
      <div class="col-lg-12 grid-margin stretch-card">
        <div class="card patients-card-shell">
          <div class="card-body patients-card-body">
            <!-- En-tête de page : bandeau moderne et rassurant -->
            <h3
              v-once
              class="patients-dme-title card-title text-white rounded p-3 p-sm-3 mb-3 mb-sm-4"
            >
              <div class="patients-dme-title-main">
                <span class="patients-dme-title-icon" aria-hidden="true">
                  <i class="mdi mdi-folder-account-outline"></i>
                </span>
                <div class="patients-dme-title-text">
                  <span class="patients-dme-title-label">
                    Recherche Dossier Médical
                  </span>
                  <span class="patients-dme-title-subtitle">
                    Trouvez rapidement un patient et ouvrez son dossier en toute sérénité.
                  </span>
                </div>
              </div>
            </h3>

            <fieldset class="form-group border px-3 py-3 patients-dme-search-section">
              <legend class="w-auto px-2 patients-dme-search-legend">
                <b>Critères de recherche</b>
              </legend>
              <div class="row justify-content-center">
                <div class="col-md-8">
                  <div class="input-group patients-dme-search-group">
                    <input 
                      type="text" 
                      class="form-control patients-dme-search-input rounded-pill" 
                      placeholder="IPP, nom ou prénom du patient..."
                      v-model="query"
                      @keyup.enter="search"
                      aria-label="Rechercher un dossier médical"
                    >
                    <div class="input-group-append patients-dme-search-append">
                      <button 
                        class="btn btn-primary patients-dme-search-button rounded-pill" 
                        type="button" 
                        @click="search" 
                        :disabled="isLoading"
                      >
                        <span v-if="isLoading" class="spinner-border spinner-border-sm mr-2" role="status"></span>
                        <span class="d-none d-sm-inline">
                          <i v-if="!isLoading" class="mdi mdi-magnify mr-1"></i> Rechercher
                        </span>
                        <span class="d-inline d-sm-none">
                          <i class="mdi mdi-magnify"></i>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </fieldset>

            <!-- OPTIMISATION: Skeleton loaders pour affichage progressif -->
            <div v-if="isLoading" class="mt-4">
              <div class="table-responsive">
                <table class="table table-bordered table-hover">
                  <thead>
                    <tr style="background-color: rgb(216, 218, 216)">
                      <th>IPP</th>
                      <th>Nom du Patient</th>
                      <th>Prénoms</th>
                      <th>Sexe</th>
                      <th class="text-center">Dossier</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="n in 5" :key="`skeleton-${n}`">
                      <td><div class="skeleton-loader"></div></td>
                      <td><div class="skeleton-loader"></div></td>
                      <td><div class="skeleton-loader"></div></td>
                      <td><div class="skeleton-loader"></div></td>
                      <td><div class="skeleton-loader"></div></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div v-else-if="results.length > 0" class="mt-4">
              <div class="table-responsive patients-dme-table-wrap">
                <table class="table table-bordered table-hover mb-0">
                  <thead>
                    <tr class="patients-table-head-row">
                      <th>IPP</th>
                      <th>Nom du Patient</th>
                      <th>Prénoms</th>
                      <th>Sexe</th>
                      <th class="text-center">Dossier</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="patient in results" :key="patient.uuid || patient.id">
                      <td class="font-weight-bold">{{ patient.ipp || 'N/A' }}</td>
                      <td class="text-uppercase">{{ patient.lastname || '' }}</td>
                      <td class="text-capitalize">{{ patient.firstname || '' }}</td>
                      <td>{{ patient.gender || 'N/A' }}</td>
                      <td class="text-center">
                        <button 
                          class="btn btn-primary btn-sm px-3 py-2" 
                          @click="openDme(patient.uuid)"
                          :disabled="!patient.uuid"
                          style="font-weight: bold;"
                        >
                          <i class="mdi mdi-folder-open text-white mr-1"></i> Ouvrir le Dossier Médical
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div v-else-if="hasSearched && !isLoading" class="mt-5 text-center text-muted p-5 border rounded bg-white">
               <i class="mdi mdi-account-search-outline display-3 opacity-25"></i>
               <p class="mt-3">Aucun patient trouvé pour cette recherche.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { patientService } from "@/_services";

export default {
  name: "DmeSearch",
  data() {
    return {
      query: "",
      results: [],
      isLoading: false,
      hasSearched: false
    };
  },
  methods: {
    async search() {
      if (!this.query || this.query.trim().length < 2) {
        this.$toast.warning("Veuillez saisir au moins 2 caractères.", {
          position: "top-right",
          timeout: 3000,
        });
        return;
      }
      this.isLoading = true;
      this.hasSearched = true;
      try {
        const res = await patientService.getSearchPatients(this.query.trim());
        if (res.data && res.data.data) {
          // Gérer la pagination si présente
          this.results = res.data.data.data || res.data.data || [];
        } else {
          this.results = [];
        }
      } catch (error) {
        console.error("Erreur recherche DME:", error);
        this.results = [];
        let errorMessage = "Erreur lors de la recherche.";
        if (error.response && error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        }
        this.$toast.error(errorMessage, {
          position: "top-right",
          timeout: 5000,
        });
      } finally {
        this.isLoading = false;
      }
    },
    openDme(uuid) {
      this.$router.push({ name: "patients.dme", params: { uuid: uuid } });
    }
  }
};
</script>

<style scoped>
/* Page et carte globale */
.patients-dme-page {
  padding: 0.75rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
}

@media (min-width: 576px) {
  .patients-dme-page {
    padding: 1rem 1.25rem;
  }
}

.patients-card-shell {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
  background-color: #ffffff;
}

.patients-card-body {
  padding: 1.25rem 1rem;
}

@media (min-width: 768px) {
  .patients-card-body {
    padding: 1.75rem 1.5rem;
  }
}

/* Titre de page */
.patients-dme-title {
  background-color: var(--clr-main, #011c61) !important;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
  border-radius: 1rem;
  border: none;
}

.patients-dme-title-main {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.patients-dme-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  background-color: rgba(15, 23, 42, 0.12);
}

.patients-dme-title-icon i {
  font-size: 1.35rem;
}

.patients-dme-title-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.patients-dme-title-label {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.patients-dme-title-subtitle {
  font-size: 0.8rem;
  opacity: 0.9;
  margin-top: 0.2rem;
}

/* Bloc recherche */
.patients-dme-search-section {
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background-color: #f9fafb;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.patients-dme-search-legend {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
  color: #0f172a;
  padding: 0.15rem 0.75rem;
  border-radius: 999px;
  background-color: rgba(2, 42, 138, 0.06);
}

.patients-dme-search-group {
  display: flex;
  align-items: center;
}

.patients-dme-search-input {
  height: 45px;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  border: 1px solid #d1d5db;
}

.patients-dme-search-input:hover,
.patients-dme-search-input:focus {
  border-color: #022a8a !important;
  box-shadow: 0 0 0 0.15rem rgba(2, 42, 138, 0.25) !important;
  background-color: #ffffff !important;
  color: #0f172a !important;
}

.patients-dme-search-append {
  margin-left: 0.5rem;
  display: flex;
  align-items: center;
}

.patients-dme-search-button {
  height: 45px;
  padding: 0 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-weight: 600;
  background-color: #022a8a;
  border-color: #022a8a;
}

.patients-dme-search-button:hover {
  background-color: #021c60;
  border-color: #021c60;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(15, 23, 42, 0.2);
  transition: all 0.2s ease;
}

/* Table résultats */
.patients-dme-table-wrap {
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.patients-dme-table-wrap thead th {
  font-weight: 600;
  color: #111827;
}

/* OPTIMISATION: Styles pour skeleton loaders (affichage progressif) */
.skeleton-loader {
  height: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s ease-in-out infinite;
  border-radius: 4px;
  margin: 5px 0;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* Amélioration de la performance du rendu */
.table tbody tr {
  transition: background-color 0.2s ease;
}

.table tbody tr:hover {
  background-color: #f8f9fa;
}
</style>
