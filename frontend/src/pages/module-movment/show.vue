<template>
  <section class="container-scroller movments-detail-page">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card movments-card-shell">
          <div class="card-body movments-card-body">
            <h3
              v-once
              class="movments-detail-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3"
            >
              <div class="movments-list-title-main">
                <span class="movments-list-title-icon" aria-hidden="true">
                  <i class="mdi mdi-hospital-box-outline"></i>
                </span>
                <div class="movments-list-title-text">
                  <span class="movments-list-title-label">
                    Détail de la venue
                  </span>
                  <span class="movments-list-title-subtitle">
                    Visualisez les informations clés du séjour et du patient.
                  </span>
                </div>
              </div>
            </h3>

            <!-- Skeleton loader pendant le chargement -->
            <div v-if="isLoading" class="text-center py-5">
              <div class="spinner-border text-success" role="status">
                <span class="sr-only">Chargement...</span>
              </div>
              <p class="mt-2">Chargement des détails de la venue...</p>
            </div>

            <!-- Message d'erreur -->
            <div v-else-if="error" class="alert alert-danger" role="alert">
              <strong>Erreur :</strong> {{ error }}
                </div>

            <!-- Contenu principal -->
            <div v-else-if="movment && Object.keys(movment).length > 0" class="movments-detail-content">
              <!-- Section : Informations de la venue -->
              <section class="movments-detail-section">
                <h4 class="movments-detail-section-title">Informations de la venue</h4>
                <div class="movments-detail-grid">
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">N° Venue (IEP)</span>
                    <span class="movments-detail-value">{{ movment.iep || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">N° Patient (IPP)</span>
                    <span class="movments-detail-value">{{ movment.ipp || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Date d'arrivée</span>
                    <span class="movments-detail-value">{{ formatDate(movment.arrivaldate || movment.human_arrival_date) }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Service de traitement</span>
                    <span class="movments-detail-value">{{ movment.services_name || movment.service?.name || 'Non assigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Type d'admission</span>
                    <span class="movments-detail-value">
                      <span v-if="movment.admission_type"
                            :class="{
                              'badge movments-badge-programmee': movment.admission_type === 'programmée',
                              'badge movments-badge-urgence': movment.admission_type === 'urgence'
                            }"
                            style="text-transform: capitalize;">
                        {{ movment.admission_type }}
                      </span>
                      <span v-else class="text-muted">Non renseigné</span>
                    </span>
                  </div>
                  <div v-if="movment.responsible_doctor || movment.doctor" class="movments-detail-item movments-detail-item-full">
                    <span class="movments-detail-label">Médecin responsable</span>
                    <span class="movments-detail-value">
                      <span v-if="movment.doctor">Dr. {{ movment.doctor.name || '' }} {{ movment.doctor.prenom || movment.doctor.firstname || '' }}</span>
                      <span v-else-if="movment.responsible_doctor">Dr. {{ movment.responsible_doctor.name || '' }} {{ movment.responsible_doctor.prenom || movment.responsible_doctor.firstname || '' }}</span>
                      <span v-else class="text-muted">Non assigné</span>
                    </span>
                  </div>
                  <div class="movments-detail-item movments-detail-item-full">
                    <span class="movments-detail-label">Motif principal de la venue</span>
                    <span class="movments-detail-value">{{ displayIncomingReason }}</span>
                  </div>
                  <template v-if="movment.releasedate || movment.outgoing_reason">
                    <div class="movments-detail-item">
                      <span class="movments-detail-label">Date de sortie</span>
                      <span class="movments-detail-value">{{ formatDate(movment.releasedate) }}</span>
                    </div>
                    <div class="movments-detail-item">
                      <span class="movments-detail-label">Motif de sortie</span>
                      <span class="movments-detail-value">{{ movment.outgoing_reason || 'Non renseigné' }}</span>
                    </div>
                  </template>
                </div>
              </section>

              <!-- Section : Identité du patient -->
              <section class="movments-detail-section">
                <h4 class="movments-detail-section-title">Identité du patient</h4>
                <div class="movments-detail-grid">
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Nom</span>
                    <span class="movments-detail-value" style="text-transform: uppercase">{{ movment.lastname || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Prénom(s)</span>
                    <span class="movments-detail-value" style="text-transform: capitalize">{{ movment.firstname || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Âge</span>
                    <span class="movments-detail-value">{{ movment.age ? movment.age + ' ans' : 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Statut matrimonial</span>
                    <span class="movments-detail-value" style="text-transform: capitalize">{{ movment.marital_status || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Profession</span>
                    <span class="movments-detail-value" style="text-transform: capitalize">{{ movment.profession || 'Non renseigné' }}</span>
                  </div>
                </div>
              </section>

              <!-- Section : Coordonnées et contacts -->
              <section class="movments-detail-section">
                <h4 class="movments-detail-section-title">Coordonnées et contacts</h4>
                <div class="movments-detail-grid">
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Téléphone</span>
                    <span class="movments-detail-value">{{ movment.phone || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item">
                    <span class="movments-detail-label">Email</span>
                    <span class="movments-detail-value">{{ movment.email || 'Non renseigné' }}</span>
                  </div>
                  <div class="movments-detail-item movments-detail-item-full">
                    <span class="movments-detail-label">Numéro d'urgence</span>
                    <span class="movments-detail-value">{{ movment.emergency_contac || 'Non renseigné' }}</span>
                  </div>
                </div>
              </section>

              <!-- Boutons d'action -->
              <div class="mx-auto text-center mt-4 mb-3">
                <router-link to="/movments/list">
                  <button type="button" class="btn btn-outline-primary mr-2">
                    <i class="mdi mdi-arrow-left"></i> Retour à la liste
                  </button>
                </router-link>
                
                <button 
                  v-if="movment.patient_uuid || movment.patients_id" 
                  type="button" 
                  class="btn btn-primary mr-2"
                  @click="goToDME">
                  <i class="mdi mdi-folder-account"></i> Dossier médical (DME)
                </button>
              </div>
            </div>

            <!-- Message si aucune donnée -->
            <div v-else class="text-center py-5">
              <p class="text-muted">Aucune donnée disponible pour cette venue.</p>
              <router-link to="/movments/list">
                <button type="button" class="btn btn-outline-primary mt-3">
                  <i class="mdi mdi-arrow-left"></i> Retour à la liste
                </button>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
</section>
</template>

<script>
import Axios from "@/_services/caller.services";
import { POSITION } from "vue-toastification";

export default {
  name: "movment-show",
  props: {
    movment_id: {
      type: [String, Number],
      default: null
    },
    id: {
      type: [String, Number],
      default: null
    }
  },
  data() {
    return {
      movmentId: null,
      movment: {},
      isLoading: true,
      error: null
    };
  },
  computed: {
    displayIncomingReason() {
      const r = this.movment && this.movment.incoming_reason;
      if (!r) return 'Non renseigné';
      return r === 'Consulation' ? 'Consultation' : r;
    }
  },
  mounted() {
    // Récupérer l'ID depuis les props ou la route
    // La route utilise :id mais peut aussi être passé via props comme movment_id
    const id = this.id || this.movment_id || this.$route.params.id || this.$route.params.movment_id;
    
    if (!id) {
      this.error = "Identifiant de venue manquant";
      this.isLoading = false;
      if (this.$toast) {
        this.$toast.error("Identifiant de venue manquant", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });
      }
      // Rediriger vers la liste après 2 secondes
      setTimeout(() => {
        this.$router.push("/movments/list");
      }, 2000);
      return;
    }
    
    this.movmentId = id;
    this.fetchMovment();
  },
  methods: {
    async fetchMovment() {
      this.isLoading = true;
      this.error = null;
      
      try {
        const res = await Axios.get("/movments/" + this.movmentId);
        
        // Gérer différentes structures de réponse
        console.log("Réponse API mouvement:", res);
        if (res.data) {
          if (res.data.data && res.data.success !== false) {
            // Structure: { success: true, data: {...}, message: '...' }
            this.movment = res.data.data;
            
            // Normaliser les données du patient si elles sont dans un objet séparé
            if (this.movment.patient) {
              this.movment.lastname = this.movment.patient.lastname || this.movment.lastname;
              this.movment.firstname = this.movment.patient.firstname || this.movment.firstname;
              this.movment.age = this.movment.patient.age || this.movment.age;
              this.movment.phone = this.movment.patient.phone || this.movment.phone;
              this.movment.email = this.movment.patient.email || this.movment.email;
              this.movment.gender = this.movment.patient.gender || this.movment.gender;
              this.movment.marital_status = this.movment.patient.marital_status || this.movment.marital_status;
              this.movment.profession = this.movment.patient.profession || this.movment.profession;
              this.movment.patient_uuid = this.movment.patient.uuid || this.movment.patient_uuid;
            }
            
            // Normaliser les données du service
            if (this.movment.service) {
              this.movment.services_name = this.movment.service.name || this.movment.services_name;
            }
            
            console.log("Mouvement normalisé:", this.movment);
          } else if (res.data.success === false) {
            this.error = res.data.message || "Erreur lors du chargement de la venue";
          } else if (Object.keys(res.data).length > 0 && !res.data.data) {
            // Structure directe: { ... }
            this.movment = res.data;
          } else {
            this.error = "Aucune donnée disponible pour cette venue";
          }
        } else {
          this.error = "Aucune donnée disponible pour cette venue";
        }
      } catch (error) {
        console.error("Erreur lors du chargement de la venue:", error);
        
        if (error.response) {
          if (error.response.status === 404) {
            this.error = "Venue non trouvée";
          } else if (error.response.status === 403) {
            this.error = "Vous n'avez pas les permissions nécessaires";
          } else if (error.response.status === 500) {
            this.error = "Erreur serveur. Veuillez contacter l'administrateur.";
          } else {
            this.error = error.response.data && error.response.data.message 
              ? error.response.data.message 
              : "Erreur lors du chargement de la venue";
          }
        } else if (error.request) {
          this.error = "Erreur de connexion. Vérifiez votre connexion internet.";
        } else {
          this.error = "Une erreur inattendue s'est produite";
        }
        
        if (this.$toast) {
          this.$toast.error(this.error, {
            position: POSITION.TOP_RIGHT,
            timeout: 5000,
          });
        }
      } finally {
        this.isLoading = false;
      }
    },
    
    formatDate(dateString) {
      if (!dateString) return 'Non renseigné';
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (error) {
        return dateString;
      }
    },
    
    goToDME() {
      // Utiliser patient_uuid si disponible, sinon utiliser patients_id
      const patientUuid = this.movment.patient_uuid || this.movment.patients_uuid;
      
      if (patientUuid) {
        this.$router.push({ 
          name: "patients.dme", 
          params: { uuid: patientUuid } 
        });
      } else if (this.movment.patients_id) {
        // Si seulement l'ID est disponible, on peut essayer de récupérer l'UUID
        // ou rediriger vers une page de recherche
        this.$toast.warning("UUID du patient non disponible. Veuillez accéder au DME depuis la liste des patients.", {
          position: POSITION.TOP_RIGHT,
          timeout: 5000,
        });
      }
    }
  }
};
</script>

<style scoped>
@import "../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

.movments-detail-page {
  background: radial-gradient(circle at top left, #f0f9ff 0, #e0f2fe 25%, #f9fafb 60%, #f1f5f9 100%);
  min-height: 100vh;
  padding-top: 0.5rem;
}

.movments-card-shell {
  border: none;
  border-radius: 0.75rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.movments-card-body {
  padding-top: 1rem;
  padding-bottom: 1.5rem;
}

.movments-detail-title {
  background: linear-gradient(90deg, #011c61, #0ea5e9);
  border: none;
  margin-bottom: 1.25rem;
}
.movments-list-title-main {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}
.movments-list-title-text {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.movments-list-title-label {
  font-size: 1.1rem;
  font-weight: 600;
}
.movments-list-title-subtitle {
  font-size: 0.8rem;
  font-weight: 400;
  opacity: 0.9;
  display: block;
}

/* Bloc détail : sections en grille, sans table pour éviter artefacts */
.movments-detail-content {
  margin-top: 0.5rem;
}
.movments-detail-section {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin-bottom: 1rem;
  background: #fff;
}
.movments-detail-section-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #011c61;
  margin: 0 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(1, 28, 97, 0.15);
}
.movments-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem 1.5rem;
}
.movments-detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}
.movments-detail-item-full {
  grid-column: 1 / -1;
}
.movments-detail-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  text-transform: none;
}
.movments-detail-value {
  font-size: 0.95rem;
  color: #1e293b;
  word-break: break-word;
}
@media (max-width: 768px) {
  .movments-detail-grid {
    grid-template-columns: 1fr;
  }
}

.movments-badge-programmee {
  background-color: #011c61;
  color: #fff;
}
.movments-badge-urgence {
  background-color: #b91c1c;
  color: #fff;
}
</style>
