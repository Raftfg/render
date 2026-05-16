<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card patient-detail-card">
          <div class="patient-detail-header">
            <button
              type="button"
              class="btn-retour"
              @click="$router.push('/patients/list')"
              title="Retour à la liste"
            >
              <i class="mdi mdi-arrow-left"></i> Retour
            </button>
            <h3 class="patient-detail-title">
              Détails du patient
            </h3>
            <span class="patient-detail-header-spacer"></span>
          </div>
          <div class="card-body patient-detail-body">
            <div v-if="isLoading" class="text-center py-5">
              <div class="spinner-border text-success" role="status">
                <span class="sr-only">Chargement...</span>
              </div>
              <p class="mt-2">Chargement des détails du patient...</p>
            </div>

            <div v-else class="patient-detail-content">
              <!-- Identité du patient -->
              <section class="patient-section">
                <h4 class="patient-section-title">Identité du patient</h4>
                <div class="patient-field-grid">
                  <div class="patient-field">
                    <div class="patient-field-label">Nom</div>
                    <div class="patient-field-value text-uppercase">{{ patient.lastname }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Prénom(s)</div>
                    <div class="patient-field-value text-capitalize">{{ patient.firstname }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Nom marital</div>
                    <div class="patient-field-value text-capitalize">{{ patient.nom_marital }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Profession</div>
                    <div class="patient-field-value text-capitalize">{{ patient.profession }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Sexe</div>
                    <div class="patient-field-value text-capitalize">{{ patient.gender }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Situation matrimoniale</div>
                    <div class="patient-field-value text-capitalize">{{ patient.marital_status }}</div>
                  </div>
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Date de naissance</div>
                    <div class="patient-field-value text-lowercase">
                      {{ patient.date_birth }}
                      <span v-if="patient.age">
                        &nbsp;soit <strong>{{ patient.age }} ans</strong>
                      </span>
                    </div>
                  </div>
                  <div class="patient-field patient-field-wide" v-if="patient.date_deces">
                    <div class="patient-field-label">Date de décès</div>
                    <div class="patient-field-value text-lowercase">{{ patient.date_deces }}</div>
                  </div>
                </div>
              </section>

              <!-- Coordonnées et contacts -->
              <section class="patient-section">
                <h4 class="patient-section-title">Coordonnées et contacts</h4>
                <div class="patient-field-grid">
                  <div class="patient-field">
                    <div class="patient-field-label">Pays</div>
                    <div class="patient-field-value text-capitalize">BENIN</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Département</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.departement || 'Non renseigné' }}
                    </div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Commune</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.commune || 'Non renseigné' }}
                    </div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Arrondissement</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.arrondissement || 'Non renseigné' }}
                    </div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Quartier</div>
                    <div class="patient-field-value text-capitalize">{{ patient.quartier }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Maison</div>
                    <div class="patient-field-value text-capitalize">{{ patient.maison }}</div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">CIP</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.code_postal }}
                    </div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Téléphone mobile</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.phone }}
                    </div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Numéro d'urgence</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.emergency_contac }}
                    </div>
                  </div>
                  <div class="patient-field">
                    <div class="patient-field-label">Numéro Whatsapp</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.whatsapp }}
                    </div>
                  </div>
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Email</div>
                    <div class="patient-field-value text-lowercase">
                      {{ patient.email }}
                    </div>
                  </div>
                </div>
              </section>

              <!-- Père -->
              <section class="patient-section">
                <h4 class="patient-section-title">Père</h4>
                <div class="patient-field-grid">
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Nom et prénom(s)</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.nom_pere }}
                    </div>
                  </div>
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Téléphone</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.phone_pere }}
                    </div>
                  </div>
                </div>
              </section>

              <!-- Mère -->
              <section class="patient-section">
                <h4 class="patient-section-title">Mère</h4>
                <div class="patient-field-grid">
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Nom et prénom(s)</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.nom_mere }}
                    </div>
                  </div>
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Téléphone</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.phone_mere }}
                    </div>
                  </div>
                </div>
              </section>

              <!-- Autres informations -->
              <section class="patient-section">
                <h4 class="patient-section-title">Autres informations</h4>
                <div class="patient-field-grid">
                  <div class="patient-field patient-field-wide">
                    <div class="patient-field-label">Informations additionnelles</div>
                    <div class="patient-field-value text-capitalize">
                      {{ patient.autre }}
                    </div>
                  </div>
                </div>
              </section>

              <!-- Bouton retour en bas -->
              <div class="text-center mt-3 mb-2">
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="$router.push('/patients/list')"
                >
                  <i class="mdi mdi-arrow-left mr-1"></i> Retour à la liste
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<script>
import Vue from "vue";
import VueFormWizard from "vue-form-wizard";
import "vue-form-wizard/dist/vue-form-wizard.min.css";
import { patientService } from "@/_services";
import { paysService } from "@/_services";
import { departementService } from "@/_services";
import { communeService } from "@/_services";
import { arrondissementService } from "@/_services";
import { quartierService } from "@/_services";
import { insuranceService } from "@/_services";
import { packService } from "@/_services";
import cacheService from "@/_services/cache.service";

import { useToast, POSITION } from "vue-toastification";
Vue.use(VueFormWizard);
export default {
  name: "create-patient",
  props: ["uuid"],
  data() {
    return {
      isLoading: false,
      pays: [],
      filiations: [],
      departements: [],
      pack: [],
      insuranceSelected: null,
      communes: [],
      arrondissements: [],
      quartiers: [],
      insurances: [],
      packs: [],
      patient: {
        lastname: "",
        firstname: "",
        age: "",
        date_deces: "",
        maison: "",
        phone: "",
        email: "",
        whatsapp: "",
        profession: "",
        marital_status: "",
        emergency_contac: "",
        date_birth: "",
        max_date: "",
        autre: "",
        nom_marital: "",
        code_postal: "",
        gender: "",
        pays: "BENIN",
        departement: "",
        commune: "",
        arrondissement: "",
        quartier: "",
        nom_pere: "",
        phone_pere: "",
        nom_mere: "",
        phone_mere: "",
        insurance: "",
        pack: "",
        percentage: "",
      },
    };
  },
  mounted() {
    // OPTIMISATION : Gestion du chargement et des erreurs
    this.isLoading = true;
    
    patientService.getPatient(this.uuid)
      .then((res) => {
        if (res.data && res.data.data) {
          const data = res.data.data;
          this.patient = {
            ...this.patient, // Garder les valeurs par défaut
            ...data,         // Écraser avec les données de l'API
          };
          this.patient.uuid = this.uuid;

          // Mapper les relations imbriquées
          this.patient.departement = (data.departements && data.departements.nom) ? data.departements.nom : 'Non renseigné';
          this.patient.commune     = (data.communes && data.communes.nom)         ? data.communes.nom     : 'Non renseigné';
          this.patient.arrondissement = (data.arrondissements && data.arrondissements.nom) ? data.arrondissements.nom : 'Non renseigné';

          // SÉCURISATION : Vérification de l'existence des assurances
          if (data.patient_insurances &&
              data.patient_insurances.data &&
              data.patient_insurances.data.length > 0 &&
              data.patient_insurances.data[0].pack) {
            const pack = data.patient_insurances.data[0].pack;
            if (pack.insurances && pack.insurances.name) {
              this.patient.insurance = pack.insurances.name;
            }
            if (pack.designation) {
              this.patient.pack = pack.designation;
            }
            if (pack.percentage) {
              this.patient.percentage = pack.percentage;
            }
          }
        }
      })
      .catch((error) => {
        console.error("Erreur lors du chargement du patient:", error);
        this.$toast.error("Erreur lors du chargement des détails du patient", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });
        // Redirection vers la liste en cas d'erreur
        this.$router.push("/patients/list");
      })
      .finally(() => {
        this.isLoading = false;
      });

    // OPTIMISATION : Chargement des données de référence avec cache
    const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

    const fetchWithCache = (service, method, dataProperty, url) => {
      const cachedData = cacheService.get(url);
      if (cachedData) {
        this[dataProperty] = cachedData;
      } else {
        service[method]()
          .then((res) => {
            if (res.data && res.data.data) {
              this[dataProperty] = res.data.data;
              cacheService.set(url, {}, res.data.data, CACHE_TTL);
            }
          })
          .catch((err) => console.error(`Erreur chargement ${dataProperty}:`, err));
      }
    };

    fetchWithCache(insuranceService, 'getAllInsurances', 'insurances', '/insurances');
    fetchWithCache(packService, 'getAllPacks', 'packs', '/packs');
    fetchWithCache(paysService, 'getAllpays', 'pays', '/pays');
    fetchWithCache(departementService, 'getAlldepartements', 'departements', '/departements');
    fetchWithCache(communeService, 'getAllcommunes', 'communes', '/communes');
    fetchWithCache(arrondissementService, 'getAllarrondissements', 'arrondissements', '/arrondissements');
  },

  filters: {
    capitalizeFirstLetter(value) {
      if (value.length > 0) {
        return value.charAt(0).toUpperCase() + value.slice(1);
      }
      return value;
    },
  },
  methods: {
    calculateAge() {
      if (this.patient.date_birth) {
        const birthDate = new Date(this.patient.date_birth);
        const currentDate = new Date();
        const age = currentDate.getFullYear() - birthDate.getFullYear();

        // Vérifie si l'anniversaire de cette année n'a pas encore eu lieu
        if (
          currentDate.getMonth() < birthDate.getMonth() ||
          (currentDate.getMonth() === birthDate.getMonth() &&
            currentDate.getDate() < birthDate.getDate())
        ) {
          this.patient.age = age - 1; // Diminue l'âge d'une année
        } else {
          this.patient.age = age;
        }
      } else {
        this.errors.date_birth = "La date de naissance est requise.";
        this.patient.age = null; // Réinitialise l'âge si la date de naissance est vide
      }
    },

    validateLastName() {
      if (this.patient.lastname) {
        // Si le champ 'lastname' n'est pas vide et ne contient pas que des chiffres
        this.patient.lastname = this.patient.lastname.replace(/[0-9]/g, '');
        this.errors.lastname = "";
      } else {
        // Si le champ 'lastname' est vide ou contient des chiffres, affichez un message d'erreur
        this.errors.lastname = "Le nom ne doit pas être vide et ne doit pas contenir de chiffres.";
      }
    },

    validateFirstName() {
      // Validation du prénom
      if (this.patient.firstname) {
        this.patient.firstname = this.patient.firstname.replace(/[0-9]/g, '');
        this.errors.firstname = "";
      } else {
        this.errors.firstname = "Le prénom ne doit pas être vide et ne doit pas contenir de chiffres.";
      }
    },

    validateMaritalName() {
      // Validation du prénom
      if (this.patient.nom_marital) {
        this.patient.nom_marital = this.patient.nom_marital.replace(/[0-9]/g, '');
        this.errors.nom_marital = "";
      } else {
        this.errors.nom_marital = "Le nom marital ne doit pas être vide et ne doit pas contenir de chiffres.";
      }
    },
    
    validateProfession() {
      // Validation de la profession
      if (this.patient.profession) {
        this.errors.profession = "";
        this.patient.profession = this.patient.profession.replace(/[0-9]/g, '');
      } 
      // else {
      //   this.errors.profession = "La profession ne doit pas être vide et ne doit pas contenir de chiffres.";
      // }
    },

    validatedate_birth() {
      // Validation de la date de naissance
      if (this.patient.date_birth) {
        this.errors.date_birth = "";
      } else {
        this.errors.date_birth = "La date de naissance est requise.";
      }
    },

    validateGender() {
      // Validation du genre
      if (this.patient.gender) {
        this.errors.gender = "";
      } else {
        this.errors.gender = "Le genre est requis.";
      }
    },

    validateEmergencyContact() {
      // Validation du contact d'urgence
      if (this.patient.emergency_contac) {
        this.errors.emergency_contac = "";
        this.patient.emergency_contac = this.patient.emergency_contac.replace(/[^0-9]/g, '');
      } else {
        this.errors.emergency_contac = "Le contact d'urgence est requis.";
      }
    },

    validatePhone() {
      // Validation du contact
      if (this.patient.phone) {
        this.errors.phone = "";
        this.patient.phone = this.patient.phone.replace(/[^0-9]/g, '');
      } 
      // else {
      //   this.errors.phone = "Le numéro de téléphone d'urgence est requis.";
      // }
    },

    validateWhatsapp() {
      // Validation du contact whatsapp
      if (this.patient.whatsapp) {
        this.errors.whatsapp = "";
        this.patient.whatsapp = this.patient.whatsapp.replace(/[^0-9]/g, '');
      } 
      // else {
      //   this.errors.whatsapp = "Le numéro WhatsApp d'urgence est requis.";
      // }
    },
    
    validateNomPere() {
      // Validation dunom du père
      if (this.patient.nom_pere) {
        this.errors.nom_pere = "";
        this.patient.nom_pere = this.patient.nom_pere.replace(/[0-9]/g, '');
      } 
      // else {
      //   this.errors.nom_pere = "Le nom du père ne doit pas être vide et ne doit pas contenir de chiffres.";
      // }
    },

    validatePhonePere() {
      // Validation du contact du père
      if (this.patient.phone_pere) {
        this.errors.phone_pere = "";
        this.patient.phone_pere = this.patient.phone_pere.replace(/[^0-9]/g, '');
      } 
      // else {
      //   this.errors.phone_pere = "Le numéro du père d'urgence est requis.";
      // }
    },
    
    validateNomMere() {
      // Validation du nom de la mère
      if (this.patient.nom_pere) {
        this.errors.nom_pere = "";
        this.patient.nom_pere = this.patient.nom_pere.replace(/[0-9]/g, '');
      } 
      // else {
      //   this.errors.nom_pere = "Le nom de la mère ne doit pas être vide et ne doit pas contenir de chiffres.";
      // }
    },

    validatePhoneMere() {
      // Validation du contact de la mère
      if (this.patient.phone_mere) {
        this.errors.phone_mere = "";
        this.patient.phone_mere = this.patient.phone_mere.replace(/[^0-9]/g, '');
      } 
      // else {
      //   this.errors.whatsapp = "Le numéro de la mère d'urgence est requis.";
      // }
    },

    update() {
      // Enregistrez les données du patient dans la table "patients"
      patientService.updatePatient(this.patient).then((response) => {
        console.log("Résultat de l'ajout du patient :", response);
        this.$toast.success("Patient modifié avec succès !", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
          bodyStyle: {
            borderRadius: "10px",
            backgroundColor: "#f0f0f0",
            color: "#333",
            fontWeight: "bold",
          },
        });
        this.$router.push("/patients/list");
      });
    },

    onDepartementSelect(departementId) {
      communeService
        .getCommunes(departementId)
        .then((res) => {
          this.communes = res.data;
        })
        .catch((error) => {
          console.error(error);
        });
    },

    onCommuneSelect(communeId) {
      arrondissementService
        .getArrondissements(communeId)
        .then((res) => {
          this.arrondissements = res.data;
        })
        .catch((error) => {
          console.error(error);
        });
    },

    onArrondissementSelect(arrondissementId) {
      quartierService
        .getQuartiers(arrondissementId)
        .then((res) => {
          this.quartiers = res.data;
        })
        .catch((error) => {
          console.error(error);
        });
    },

    onInsuranceSelect(assuranceId) {
      packService
        .getPackByAssurance(assuranceId)
        .then((res) => {
          console.log(res);
          this.packs = res.data;
        })
        .catch((error) => {
          console.error(error);
        });
    },

    getToday() {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0'); // Les mois sont 0-indexés, donc on ajoute 1
      const dd = String(today.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    },
  },
  created() {
    // Appeler la méthode getToday pour initialiser max_date à "aujourd'hui" lors de la création du composant
    this.max_date = this.getToday();
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

.patient-detail-card {
  border-radius: 0.75rem;
  border: none;
  background-color: #ffffff;
  box-shadow: 0 16px 35px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.patient-detail-header {
  background-color: var(--clr-main);
  color: #ffffff;
  padding: 0.9rem 1.5rem;
  border-radius: 0.75rem 0.75rem 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 8px 22px rgba(var(--clr-main-rgb), 0.35);
}

.patient-detail-title {
  margin: 0;
  font-weight: 700;
  font-size: 1.1rem;
  letter-spacing: 0.01em;
  flex: 1;
  text-align: center;
}

.patient-detail-header-spacer {
  width: 90px; /* Même largeur que le bouton Retour pour centrer le titre */
}

.btn-retour {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  border: 1.5px solid rgba(255, 255, 255, 0.5);
  border-radius: 0.4rem;
  padding: 0.3rem 0.85rem;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
  white-space: nowrap;
}

.btn-retour:hover {
  background: rgba(255, 255, 255, 0.28);
  border-color: #ffffff;
}

.btn-retour i {
  font-size: 1rem;
}

.patient-detail-body {
  padding: 1.5rem 1.75rem 1.5rem;
}

@media (max-width: 767.98px) {
  .patient-detail-header {
    padding: 0.75rem 1rem;
  }

  .patient-detail-title {
    font-size: 1rem;
  }

  .patient-detail-body {
    padding: 1.25rem 1rem 1rem;
  }
}

/* Sections et champs de la fiche (inspiré de la vue fournie) */
.patient-detail-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.patient-section {
  background: #ffffff;
  border-radius: 0.5rem;
  border: 1px solid rgba(15, 23, 42, 0.06);
  padding: 0.85rem 1rem 0.9rem;
}

.patient-section-title {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  color: var(--clr-main);
  margin-bottom: 0.65rem;
}

.patient-field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem 0.75rem;
}

.patient-field {
  background-color: rgba(var(--clr-main-rgb), 0.02);
  border-radius: 0.35rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.patient-field.patient-field-wide {
  grid-column: 1 / -1;
}

.patient-field-label {
  display: inline-block;
  min-width: 140px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #111827;
  margin-right: 0.25rem;
}

.patient-field-value {
  display: inline;
  font-size: 0.86rem;
  color: #374151;
  word-break: break-word;
}

@media (max-width: 991.98px) {
  .patient-field-grid {
    grid-template-columns: 1fr;
  }
}

fieldset.form-group {
  border-color: rgba(15, 23, 42, 0.06);
  border-radius: 0.5rem;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
  margin-bottom: 1rem;
}

.patient-section-legend {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  color: var(--clr-main);
  padding: 0 0.75rem;
}

/* .table {
  margin-top: -1rem !important;
} */

.middle {
    display: flex !important;
    align-items: center !important;
}

.vr {
    border-right: 2px solid rgb(0, 0, 0) !important;
    height: 1.5rem !important;
}

.vr-no {
    height: 1.5rem !important;
}

.form-group {
  margin-bottom: 0.4rem !important;
}

.bg-stripped {
  background-color: rgba(var(--clr-main-rgb), 0.04);
}

.table th, .table td {
  padding: 0.5em 0.75em !important;
  vertical-align: middle !important;
}

td .form-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

td .form-group strong {
  flex: 0 0 32%;
  max-width: 260px;
  margin-right: 0.5rem;
  color: #111827;
  font-weight: 600;
  font-size: 0.85rem;
}

td .form-group span {
  flex: 1 1 0;
  color: #374151;
  font-size: 0.85rem;
  word-break: break-word;
}

@media (max-width: 767.98px) {
  td .form-group {
    flex-direction: column;
    align-items: flex-start;
  }

  td .form-group strong {
    flex: 0 0 auto;
    max-width: 100%;
    margin-right: 0;
    margin-bottom: 0.1rem;
  }

  td .form-group span {
    width: 100%;
  }
}

#confirmDeleteModal .modal-dialog {
  max-width: 500px;
  border-radius: 10px;
}

#confirmDeleteModal .modal-content {
  border: none;
  border-radius: 10px;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
}

#confirmDeleteModal .modal-header {
  background-color: #f8f9fa;
  border-radius: 10px 10px 0 0;
  border-bottom: none;
}

#confirmDeleteModal .close {
  font-size: 24px;
  color: #6c757d;
}

#confirmDeleteModal .alert {
  border-radius: 10px;
}

#confirmDeleteModal .alert p {
  margin-bottom: 0;
  font-weight: bold;
}

#confirmDeleteModal .modal-body {
  padding: 20px;
}

#confirmDeleteModal .modal-title {
  margin-bottom: 10px;
  font-size: 18px;
  font-weight: bold;
}

#confirmDeleteModal .modal-value {
  margin-bottom: 10px;
  font-size: 16px;
}

#confirmDeleteModal .modal-footer {
  border-top: none;
  background-color: #f8f9fa;
  border-radius: 0 0 10px 10px;
}

#confirmDeleteModal .btn-danger {
  background-color: #dc3545;
  border-color: #dc3545;
}

#confirmDeleteModal .btn-danger:hover,
#confirmDeleteModal .btn-danger:focus {
  background-color: #c82333;
  border-color: #bd2130;
}

.text-bold {
  font-weight: bold;
}

.btn-connexion-green {
  border: 3px solid var(--clr-main) !important;

  box-shadow: none !important;
  font-weight: 700 !important;
  /* font-size: 16px !important; */
  color: #ffffff !important;
  background-color: var(--clr-main);

  /* Ajustez la taille du texte selon vos préférences */
  /* padding: 0.685rem 0.49rem !important; */
}

.btn-connexion-green:hover {
  /* Changez la couleur de fond au survol */
  /* color: var(--clr-main) !important; */
  color: var(--clr-main) !important;
  background-color: #ffffff !important;
  /* Par exemple, une couleur de fond différente au survol */
}

</style>
