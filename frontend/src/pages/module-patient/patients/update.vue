<template>
  <section class="container-scroller patients-create-page">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card patients-form-card-shell">
          <div class="card-body patients-form-card-body">
            <!-- En-tête de page : bandeau rassurant -->
            <h3
              v-once
              class="patients-form-title card-title text-white rounded p-3 p-sm-3 mb-3 mb-sm-4"
            >
              <div class="patients-form-title-main">
                <span class="patients-form-title-icon" aria-hidden="true">
                  <i class="mdi mdi-account-edit-outline"></i>
                </span>
                <div class="patients-form-title-text">
                  <span class="patients-form-title-label">
                    Modifier le patient
                  </span>
                  <span class="patients-form-title-subtitle">
                    Mettez à jour les informations du patient en toute sérénité.
                  </span>
                </div>
              </div>
            </h3>
            <div v-if="isLoading" class="text-center py-5">
              <div class="spinner-border text-success" role="status">
                <span class="sr-only">Chargement...</span>
              </div>
              <p class="mt-2">Chargement des données du patient...</p>
            </div>
            <form v-else @submit.prevent="update" class="patients-form">
              <fieldset class="form-group border px-3 py-1 patients-form-section">
                <legend class="w-auto px-2"><b style="font-size: 12px;">Identité du patient</b></legend>
                <div class="row">

                  <div class="col-md-6">
                    <div class="form-group">
                      <label>Nom <span style="color: red">*</span></label>
                      <input type="text" maxlength="50" class="form-control"
                        style="text-transform: uppercase" placeholder="Nom" v-model="patient.lastname" @input="validateLastName"/>
                      <!-- Affichage de l'erreur pour le champ 'lastname' -->
                      <div class="error-message" v-show="errors.lastname">
                        {{ errors.lastname }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-group">
                      <label>Prénom(s) <span style="color: red">*</span></label>
                      <input type="text" maxlength="50" style="text-transform: capitalize" class="form-control"
                        placeholder="Prénom" v-model="patient.firstname" @input="validateFirstName"/>
                      <div class="error-message" v-show="errors.firstname" >
                      {{ errors.firstname }}
                    </div>
                    </div>
                    <!-- @blur="validateFirstName" -->
                  </div>

                </div>
                <div class="row">
                  <div class="col-md-3">
                    <div class="form-group">
                      <label>Nom marital </label>
                      <input type="text" class="form-control" style="text-transform: uppercase"
                        placeholder="Nom Marital" v-model="patient.nom_marital" @input="validateMaritalName"/>
                      <div class="error-message" v-show="errors.nom_marital">
                        {{ errors.nom_marital }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="form-group">
                      <label>Profession </label>
                      <input type="text" class="form-control" style="text-transform: capitalize"
                        placeholder="profession" v-model="patient.profession" @input="validateProfession"/>
                      <div class="error-message" v-show="errors.profession">
                        {{ errors.profession }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-group controls">
                      <label>Sexe<span style="color: red">*</span>
                      </label>
                      <select v-model="patient.gender" class="form-control mb-3" @change="validateGender">
                        <option value="">Sélectionner</option>
                        <option value="Masculin">Masculin</option>
                        <option value="Feminin">Feminin</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-3">
                    <div class="form-group">
                      <label>Date de Naissance <span style="color: red">*</span></label>                      
                      <input type="date" class="form-control" :max="max_date" v-model="patient.date_birth" @input="calculateAge"/>
                      <div class="error-message" v-show="errors.date_birth">
                          {{ errors.date_birth }}
                        </div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="form-group">
                      <label>Âge</label>
                      <input type="number" class="form-control" v-model="patient.age" readonly />
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="form-group">
                      <label>Date de décès</label>                      
                      <input type="date" class="form-control" :max="max_date" v-model="patient.date_deces" @input="validateDateDeces"/>
                      <div class="error-message" v-show="errors.date_deces">
                          {{ errors.date_deces }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-3">
                    <div class="form-group controls">
                      <label>Situation Matrimoniale
                      </label>
                      <select v-model="patient.marital_status" class="form-control mb-3">
                        <option value="">Sélectionner</option>
                        <option value="Célibataire sans enfant">Célibataire sans enfant</option>
                        <option value="Célibataire avec enfant">Célibataire avec enfant</option>
                        <option value="Marié">Marié(e)</option>
                        <option value="Veuve">Veuf(ve)</option>
                        <option value="Concubinage">Concubinage</option>
                        <option value="Union libre">Union libre</option>
                        <option value="Divorcé">Divorcé(e)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </fieldset>

              <fieldset class="form-group border px-3 py-1 patients-form-section">
                <legend class="w-auto px-2"><b style="font-size: 12px;">Coordonnées et Contacts</b></legend>
                <div class="row">
                  <div class="col-md-4">
                    <div class="form-group controls">
                      <label>Pays </label>
                      <input type="text" class="form-control" style="text-transform: uppercase" :value="selectedPaysName" readonly/>
                      <input type="hidden" v-model="patient.pays_id" />
                      <!-- <select v-model="patient.pays_id" class="form-control mb-3">
                        <option value="null">Sélectionner un Pays</option>
                        <option v-for="pays in pays" :key="pays.id" :value="pays.id">
                          {{ pays.nom }}
                        </option>
                      </select> -->
                    </div>
                  </div> <div class="col-md-4">
                    <div class="form-group controls">
                      <label>Département </label>
                      <select v-model="patient.departements_id" @change="onDepartementSelect(patient.departements_id)" class="form-control mb-3">
                        <option value="null">Sélectionner un département</option>
                        <option v-for="departement in departements" :key="departement.id" :value="departement.id">
                            {{ departement.nom }}
                          </option>
                      </select>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group controls">
                      <label>Commune </label>
                      <select v-model="patient.communes_id" @change="onCommuneSelect(patient.communes_id)" class="form-control mb-3">
                        <option value="null">Sélectionner un département</option>
                        <option v-for="commune in communes" :key="commune.id" :value="commune.id">
                          {{ commune.nom }}
                        </option>
                      </select>
                    </div>
                  </div>

                </div>

                <div class="row">
                  <div class="col-md-4">
                    <div class="form-group controls">
                      <label>Arrondissement
                      </label>
                      <select v-model="patient.arrondissements_id" @change="
                        onArrondissementSelect(patient.arrondissements_id)" class="form-control mb-3">
                        <option value="null">
                          Sélectionner un Arrondissement
                        </option>

                        <option v-for="arrondissement in arrondissements" :key="arrondissement.id"
                          :value="arrondissement.id">
                          {{ arrondissement.nom }}
                        </option>
                      </select>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label>Quartier</label>
                      <input type="text" class="form-control" style="text-transform: capitalize"
                        placeholder="Entrez votre quartier" v-model="patient.quartier" @input="validateQuartier" />
                      <div class="error-message" v-show="errors.quartier">
                        {{ errors.quartier }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label>Maison
                      </label>
                      <input type="text" class="form-control" style="text-transform: capitalize"
                        placeholder="Maison..." v-model="patient.maison" @input="validateMaison" />
                      <div class="error-message" v-show="errors.maison">
                        {{ errors.maison }}
                      </div>
                    </div>
                  </div>
                

                </div>
                <div class="row">
                  <div class="col-md-4">
                    <div class="form-group">
                      <label>Cert. d'Identification Pers. (CIP)</label>
                      <input type="text" minlength="14" maxlength="14" class="form-control" placeholder="00229" v-model="patient.code_postal" @input="validateCIP"/>
                      <div class="error-message" v-show="errors.code_postal">
                        {{ errors.code_postal }}
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-4">
                    <div class="form-group">
                      <label>Téléphone mobile <span style="color: red">*</span>
                      </label>
                      <input type="text" maxlength="10" class="form-control" placeholder="0199999999" v-model="patient.phone" @input="validatePhone"/>
                      <div class="error-message" v-show="errors.phone">
                        {{ errors.phone }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label>Numéro d'Urgence
                        <span style="color: red">*</span></label>
                      <input type="text" maxlength="10" class="form-control" placeholder="0199999999" v-model="patient.emergency_contac" @input="validateEmergencyContact"/>
                      <div class="error-message" v-show="errors.emergency_contac">
                          {{ errors.emergency_contac }}
                      </div> 
                    </div>
                  </div>
                </div>
                <div class="row">
                  
                  <div class="col-md-6">
                    <div class="form-group">
                      <label>Numéro Whatsapp
                      </label>
                      <input type="text" maxlength="10" class="form-control" placeholder="0199999999" v-model="patient.whatsapp" @input="validateWhatsapp"/>
                      <div class="error-message" v-show="errors.whatsapp">
                        {{ errors.whatsapp }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-group">
                      <label>Email</label>
                      <input type="email" class="form-control" placeholder="xyz@example.com" v-model="patient.email"/>
                      <div class="error-message" v-show="errors.email">
                        {{ errors.email }}
                      </div>
                    </div>
                  </div>
                
                </div>
              </fieldset>

              <div class="row">
                <div class="col-md-6">

                  <fieldset class="form-group border px-3 py-1 patients-form-section">
                    <legend class="w-auto px-2"><b style="font-size: 12px;">Père</b></legend>
                    <div class="form-group">
                      <label for="firstname">Nom et prénom(s)</label>
                      <input type="text" maxlength="100" class="form-control" id="firstname" placeholder="Nom et prénom..." style="text-transform: capitalize"
                        name="firstname" v-model="patient.nom_pere" @input="validateNomPere">
                      <div class="error-message" v-show="errors.nom_pere">
                        {{ errors.nom_pere }}
                      </div>
                    </div>
                    <div class="form-group">
                      <label for="lastname">Téléphone</label>
                      <input type="text" maxlength="10" class="form-control" id="lastname" placeholder="0199999999"
                        name="lastname" v-model="patient.phone_pere" @input="validatePhonePere">
                      <div class="error-message" v-show="errors.phone_pere">
                        {{ errors.phone_pere }}
                      </div>
                    </div>
                  </fieldset>
                </div>
                <div class="col-md-6">

                  <fieldset class="form-group border px-3 py-1 patients-form-section">
                    <legend class="w-auto px-2"><b style="font-size: 12px;">Mère</b></legend>
                    <div class="form-group">
                      <label for="firstname">Nom et prénom(s)</label>
                      <input type="text" maxlength="100" class="form-control firstname" id="firstname" placeholder="Nom et prénom..." style="text-transform: capitalize"
                        name="firstname" v-model="patient.nom_mere" @input="validateNomMere">
                      <div class="error-message" v-show="errors.nom_mere">
                        {{ errors.nom_mere }}
                      </div>
                    </div>
                    <div class="form-group">
                      <label for="lastname">Téléphone</label>
                      <input type="text" maxlength="10" class="form-control lastname" id="lastname" placeholder="0199999999"
                        name="lastname" v-model="patient.phone_mere" @input="validatePhoneMere">
                      <div class="error-message" v-show="errors.phone_mere">
                        {{ errors.phone_mere }}
                      </div>
                    </div>
                  </fieldset>
                </div>
              </div>

              <fieldset class="form-group border px-3 py-1 patients-form-section">
                <legend class="w-auto px-2"><b style="font-size: 12px;">Autres informations</b></legend>
                <div class="row">
                  <div class="col-md-12">
                    <div class="form-group">
                      <label>Informations additionnelles</label>
                      <textarea type="text" class="form-control" rows="6"
                        placeholder="Autres informations" v-model="patient.autre" @input="validateAutre"></textarea>
                      <div class="error-message" v-show="errors.autre">
                        {{ errors.autre }}
                      </div>
                    </div>
                  </div>
                </div>
              </fieldset>

              <div class="mx-auto text-center patients-form-actions">
                <router-link to="/patients/list">
                  <button type="button" class="btn btn-outline-primary mr-2">Annuler</button>
                </router-link>
                <button type="submit" class="btn btn-primary mr-2" :disabled="isSubmitting">
                  <span v-if="isSubmitting" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  <span v-if="!isSubmitting">Enregistrer</span>
                  <span v-else>Enregistrement...</span>
                </button>
              </div>
            </form>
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

import { useToast, POSITION } from "vue-toastification";
import cacheService from "@/_services/cache.service";
Vue.use(VueFormWizard);
export default {
  name: "create-patient",
  props: ["uuid"],
  data() {
    return {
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
        gender: "Feminin",
        pays_id: null,
        departements_id: "",
        communes_id: null,
        arrondissements_id: null,
        quartiers_id: null,
        nom_pere: "",
        phone_pere: "",
        phone_mere: "",
        nom_mere: "",
        date_mere: "",
        date_pere: "",
        uuid: "",
        id: "",        
        pack_id: "",
      },
      isLoading: false,
      isSubmitting: false,
      errors: {
        lastname: "", // Message d'erreur pour le champ 'lastname'
        firstname: "",
        date_birth: "",
        gender: "",
        nom_marital: "",
        profession: "",
        email: "",
        emergency_contac: "",
        phone: "",
        whatsapp: "",
        nom_pere: "",
        phone_pere: "",
        nom_mere: "",
        phone_mere: "",
        code_postal: "",
        quartier: "",
        maison: "",
        autre: "",
      },
    };
  },
  async mounted() {
    this.isLoading = true;
    this.patient.max_date = new Date().toISOString().split("T")[0];
    
    try {
      // OPTIMISATION: Charger d'abord le patient, puis charger les autres données en parallèle
      const res = await patientService.getPatient(this.uuid);
      
      if (res.data && res.data.data) {
        this.patient = res.data.data;
        this.patient.uuid = this.uuid;
        
        // Sécurisation de l'accès aux relations
        if (res.data.data.departements) {
          this.patient.departements_id = res.data.data.departements.id;
        }
        if (res.data.data.communes) {
          this.patient.communes_id = res.data.data.communes.id;
        }
        if (res.data.data.arrondissements) {
          this.patient.arrondissements_id = res.data.data.arrondissements.id;
        }

        // Sauvegarder les IDs AVANT le chargement asynchrone des données dépendantes
        // car isLoading sera mis à false avant que les appels asynchrones ne terminent
        this._initialCommuneId = this.patient.communes_id || null;
        this._initialArrondissementId = this.patient.arrondissements_id || null;
        
        // Sécurisation de l'accès aux assurances
        if (res.data.data.patient_insurances && res.data.data.patient_insurances.data && res.data.data.patient_insurances.data.length > 0) {
          const firstInsurance = res.data.data.patient_insurances.data[0];
          if (firstInsurance.pack) {
            if (firstInsurance.pack.insurances) {
              this.insuranceSelected = firstInsurance.pack.insurances.uuid;
            }
            this.patient.pack_id = firstInsurance.pack.uuid;
          }
        }
        
        // OPTIMISATION: Charger les données dépendantes après avoir chargé le patient
        this.loadDependentData();
      }
      this.isLoading = false;
    } catch (error) {
      console.error("Erreur lors du chargement du patient:", error);
      this.isLoading = false;
      this.$toast.error("Erreur lors du chargement du patient", {
        position: "top-right",
        timeout: 3000,
      });
    }
  },
  
  computed: {
    selectedPaysName() {
      if (!this.patient.pays_id) return "Bénin";
      const p = this.pays.find(p => p.id === this.patient.pays_id);
      return p ? p.nom : "Bénin";
    }
  },
  
  methods: {
    // OPTIMISATION: Méthode séparée pour charger les données dépendantes
    loadDependentData() {
      // Charger les départements en premier
      departementService
        .getAlldepartements()
        .then((res) => {
          this.departements = res.data.data || [];
          // Charger les communes seulement si un département est sélectionné
          if (this.patient.departements_id) {
            this.onDepartementSelect(this.patient.departements_id);
          }
        })
        .catch((err) => {
          console.error("Erreur chargement départements:", err);
          this.departements = [];
        });

      // OPTIMISATION: Charger les autres données en parallèle (non critiques)
      Promise.all([
        insuranceService.getAllInsurances().catch(() => ({ data: { data: [] } })),
        packService.getAllPacks().catch(() => ({ data: { data: [] } })),
        paysService.getAllpays().catch(() => ({ data: { data: [] } }))
      ]).then(([insurancesRes, packsRes, paysRes]) => {
        this.insurances = insurancesRes.data.data || [];
        this.packs = packsRes.data.data || [];
        this.pays = paysRes.data.data || [];
      }).catch((error) => {
        console.error("Erreur lors du chargement des données:", error);
      });
    },

    calculateAge() {
      if (this.patient.date_birth) {
        const birthDate = new Date(this.patient.date_birth);
        const currentDate = new Date();
        const age = currentDate.getFullYear() - birthDate.getFullYear();

        // Vérifie si l'anniversaire de cette année n'a pas encore eu lieu
        let calculatedAge = age;
        if (
          currentDate.getMonth() < birthDate.getMonth() ||
          (currentDate.getMonth() === birthDate.getMonth() &&
            currentDate.getDate() < birthDate.getDate())
        ) {
          calculatedAge = age - 1; // Diminue l'âge d'une année
        }
        
        if (calculatedAge < 0) {
          this.patient.age = 0;
          this.errors.date_birth = "La date de naissance ne peut pas être dans le futur";
        } else {
          this.patient.age = calculatedAge;
          this.errors.date_birth = "";
        }
      }
      // else {
      //   this.errors.date_birth = "La date de naissance est requise.";
      //   this.patient.age = null; // Réinitialise l'âge si la date de naissance est vide
      // }
    },
    
    validateDateDeces() {
      if (this.patient.date_deces) {
        const decesDate = new Date(this.patient.date_deces);
        const birthDate = new Date(this.patient.date_birth);

        console.log(decesDate);
        // Vérifie si l'anniversaire de cette année n'a pas encore eu lieu
        if (decesDate.getMonth() === birthDate.getMonth() && decesDate.getDate() < birthDate.getDate()) {
          this.errors.date_deces = "La date de décès ne peut pas être antérieure à la date de naissance.";
          this.patient.date_deces = null;
        } else {
          this.errors.date_deces = null;
        }
      } 
      // else {
      //   this.errors.date_deces = "La date de naissance est requise.";
      // }
    },

    validateLastName() {
      if (this.patient.lastname) {
        this.patient.lastname = this.patient.lastname.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patient.lastname = this.patient.lastname.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patient.lastname.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.lastname)) {
          this.errors.lastname = "Le nom doit contenir au moins une lettre.";
        } else {
          this.errors.lastname = "";
        }
      } else {
        this.errors.lastname = "Le nom ne doit pas être vide.";
      }
    },

    validateFirstName() {
      if (this.patient.firstname) {
        this.patient.firstname = this.patient.firstname.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patient.firstname = this.patient.firstname.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patient.firstname.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.firstname)) {
          this.errors.firstname = "Le prénom doit contenir au moins une lettre.";
        } else {
          this.errors.firstname = "";
        }
      } else {
        this.errors.firstname = "Le prénom ne doit pas être vide.";
      }
    },

    validateMaritalName() {
      if (this.patient.nom_marital) {
        this.patient.nom_marital = this.patient.nom_marital.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patient.nom_marital = this.patient.nom_marital.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patient.nom_marital.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.nom_marital)) {
          this.errors.nom_marital = "Le nom marital doit contenir au moins une lettre.";
        } else {
          this.errors.nom_marital = "";
        }
      } else {
        this.errors.nom_marital = "";
      }
    },
    
    validateProfession() {
      if (this.patient.profession) {
        this.patient.profession = this.patient.profession.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patient.profession = this.patient.profession.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patient.profession.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.profession)) {
          this.errors.profession = "La profession doit contenir au moins une lettre.";
        } else {
          this.errors.profession = "";
        }
      } else {
        this.errors.profession = "";
      }
    },

    validateDatebirth() {
      // Validation de la date de naissance
      if (this.patient.date_birth) {
        this.errors.date_birth = "";
      } 
      // else {
      //   this.errors.date_birth = "La date de naissance est requise.";
      // }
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
      if (this.patient.emergency_contac) {
        this.patient.emergency_contac = this.patient.emergency_contac.replace(/[^0-9]/g, '');
        if (this.patient.emergency_contac.length > 0 && !this.patient.emergency_contac.startsWith("01")) {
          this.errors.emergency_contac = "Le numéro doit commencer par 01";
        } else {
          this.errors.emergency_contac = "";
        }
      } else {
        this.errors.emergency_contac = "";
      }
    },

    validatePhone() {
      if (this.patient.phone) {
        this.patient.phone = this.patient.phone.replace(/[^0-9]/g, '');
        if (this.patient.phone.length > 0 && !this.patient.phone.startsWith("01")) {
          this.errors.phone = "Le numéro doit commencer par 01";
        } else {
          this.errors.phone = "";
        }
      } else {
        this.errors.phone = "";
      }
    },

    validateWhatsapp() {
      if (this.patient.whatsapp) {
        this.patient.whatsapp = this.patient.whatsapp.replace(/[^0-9]/g, '');
        if (this.patient.whatsapp.length > 0 && !this.patient.whatsapp.startsWith("01")) {
          this.errors.whatsapp = "Le numéro doit commencer par 01";
        } else {
          this.errors.whatsapp = "";
        }
      } else {
        this.errors.whatsapp = "";
      }
    },
    
    validateNomPere() {
      if (this.patient.nom_pere) {
        this.patient.nom_pere = this.patient.nom_pere.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patient.nom_pere = this.patient.nom_pere.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patient.nom_pere.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.nom_pere)) {
          this.errors.nom_pere = "Ce champ doit contenir au moins une lettre.";
        } else {
          this.errors.nom_pere = "";
        }
      } else {
        this.errors.nom_pere = "";
      }
    },

    validatePhonePere() {
      if (this.patient.phone_pere) {
        this.patient.phone_pere = this.patient.phone_pere.replace(/[^0-9]/g, '');
        if (this.patient.phone_pere.length > 0 && !this.patient.phone_pere.startsWith("01")) {
          this.errors.phone_pere = "Le numéro doit commencer par 01";
        } else {
          this.errors.phone_pere = "";
        }
      } else {
        this.errors.phone_pere = "";
      }
    },
    
    validateNomMere() {
      if (this.patient.nom_mere) {
        this.patient.nom_mere = this.patient.nom_mere.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.patient.nom_mere = this.patient.nom_mere.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.patient.nom_mere.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.nom_mere)) {
          this.errors.nom_mere = "Ce champ doit contenir au moins une lettre.";
        } else {
          this.errors.nom_mere = "";
        }
      } else {
        this.errors.nom_mere = "";
      }
    },

    validatePhoneMere() {
      if (this.patient.phone_mere) {
        this.patient.phone_mere = this.patient.phone_mere.replace(/[^0-9]/g, '');
        if (this.patient.phone_mere.length > 0 && !this.patient.phone_mere.startsWith("01")) {
          this.errors.phone_mere = "Le numéro doit commencer par 01";
        } else {
          this.errors.phone_mere = "";
        }
      } else {
        this.errors.phone_mere = "";
      }
    },

    validateCIP() {
      if (this.patient.code_postal) {
        this.patient.code_postal = this.patient.code_postal.replace(/[^0-9]/g, '');
        if (this.patient.code_postal.length > 0 && this.patient.code_postal.length < 14) {
          this.errors.code_postal = "Le CIP doit comporter exactement 14 chiffres";
        } else {
          this.errors.code_postal = "";
        }
      } else {
        this.errors.code_postal = "";
      }
    },

    validateQuartier() {
      if (this.patient.quartier) {
        this.patient.quartier = this.patient.quartier.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        if (this.patient.quartier.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.quartier)) {
          this.errors.quartier = "Le quartier doit contenir au moins une lettre.";
        } else {
          this.errors.quartier = "";
        }
      } else {
        this.errors.quartier = "";
      }
    },

    validateMaison() {
      if (this.patient.maison) {
        this.patient.maison = this.patient.maison.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        if (this.patient.maison.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.maison)) {
          this.errors.maison = "Ce champ doit contenir au moins une lettre.";
        } else {
          this.errors.maison = "";
        }
      } else {
        this.errors.maison = "";
      }
    },

    validateAutre() {
      if (this.patient.autre) {
        this.patient.autre = this.patient.autre.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        if (this.patient.autre.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.patient.autre)) {
          this.errors.autre = "Ce champ doit contenir au moins une lettre.";
        } else {
          this.errors.autre = "";
        }
      } else {
        this.errors.autre = "";
      }
    },

    update() {          
      let isValid = true;
      // Réinitialiser les erreurs sans casser la réactivité
      Object.keys(this.errors).forEach(key => {
        this.errors[key] = "";
      });

      // VALIDATION : Vérifications avant modification
      if (!this.patient.lastname){
        this.errors.lastname = "Le nom ne doit pas être vide";
        isValid = false;
      }
      if (!this.patient.firstname){
        this.errors.firstname = "Le prénom ne doit pas être vide";
        isValid = false;
      }
      if (!this.patient.emergency_contac){
        this.errors.emergency_contac = "Le contact d'urgence est requis.";
        isValid = false;
      }
      if (!this.patient.gender){
        this.errors.gender = "Le sexe est requis.";
        isValid = false;
      }
      if (!this.patient.date_birth){
        this.errors.date_birth = "La date de naissance est requise.";
        isValid = false;
      }
      if (this.patient.phone_pere && (this.patient.phone_pere.length !== 10 || !this.patient.phone_pere.startsWith("01"))) {
        this.errors.phone_pere = "Le numéro doit comporter 10 chiffres et commencer par 01";
        isValid = false;
      }

      if (this.patient.phone_mere && (this.patient.phone_mere.length !== 10 || !this.patient.phone_mere.startsWith("01"))) {
        this.errors.phone_mere = "Le numéro doit comporter 10 chiffres et commencer par 01";
        isValid = false;
      }

      if (this.patient.whatsapp && (this.patient.whatsapp.length !== 10 || !this.patient.whatsapp.startsWith("01"))) {
        this.errors.whatsapp = "Le numéro doit comporter 10 chiffres et commencer par 01";
        isValid = false;
      }

      if (this.patient.emergency_contac && (this.patient.emergency_contac.length !== 10 || !this.patient.emergency_contac.startsWith("01"))) {
        this.errors.emergency_contac = "Le numéro doit comporter 10 chiffres et commencer par 01";
        isValid = false;
      }

      if (!this.patient.phone) {
        this.errors.phone = "Le numéro de téléphone est requis.";
        isValid = false;
      } else if (this.patient.phone.length !== 10 || !this.patient.phone.startsWith("01")) {
        this.errors.phone = "Le numéro doit comporter 10 chiffres et commencer par 01";
        isValid = false;
      }

      if (!isValid) {
        this.$toast.error("Veuillez corriger les erreurs dans le formulaire", {
          position: POSITION.TOP_RIGHT,
          timeout: 3000,
        });
        return;
      }

      // OPTIMISATION : Indicateur de soumission (séparé du chargement initial)
      this.isSubmitting = true;

      // Enregistrez les données du patient dans la table "patients"
      patientService.updatePatient(this.patient)
        .then((response) => {
          console.log("Résultat de la modification du patient :", response);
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
          cacheService.clear();
          this.$router.push("/patients/list");
        })
        .catch((error) => {
          console.error("Erreur lors de la modification:", error);
          let errorMessage = "Erreur lors de la modification du patient.";
          
          if (error.response && error.response.data) {
            if (error.response.data.message) {
              errorMessage = error.response.data.message;
            }
            if (error.response.data.errors) {
              // Afficher les erreurs de validation
              const errors = error.response.data.errors;
              Object.keys(errors).forEach(key => {
                this.errors[key] = Array.isArray(errors[key]) ? errors[key][0] : errors[key];
              });
            }
          }
          
          this.$toast.error(errorMessage, {
            position: POSITION.TOP_RIGHT,
            timeout: 5000,
          });
        })
        .finally(() => {
          this.isSubmitting = false;
        });
    },

    onDepartementSelect(departementId) {
      // OPTIMISATION: Vérification pour éviter les appels avec undefined
      if (!departementId || departementId === 'null' || departementId === null) {
        this.patient.communes_id = "null";
        this.patient.arrondissements_id = "null";
        this.communes = [];
        this.arrondissements = [];
        return;
      }

      // En mode sélection manuelle (pas le chargement initial), on réinitialise les sous-champs
      const isInitialLoad = !!this._initialCommuneId;
      if (!isInitialLoad) {
         this.patient.communes_id = "null";
         this.patient.arrondissements_id = "null";
         this.arrondissements = [];
      }

      communeService
        .getCommunes(departementId)
        .then((res) => {
          this.communes = res.data.data || res.data || [];
          // Restaurer la commune initiale si on est en mode chargement initial
          if (this._initialCommuneId) {
            this.patient.communes_id = this._initialCommuneId;
            this.onCommuneSelect(this._initialCommuneId);
          }
        })
        .catch((error) => {
          console.error("Erreur chargement communes:", error);
          this.communes = [];
        });
    },

    onCommuneSelect(communeId) {
      // OPTIMISATION: Vérification pour éviter les appels avec undefined
      if (!communeId || communeId === 'null' || communeId === null) {
        this.patient.arrondissements_id = "null";
        this.arrondissements = [];
        return;
      }

      // En mode sélection manuelle, on réinitialise l'arrondissement
      // En mode restauration initiale (_initialArrondissementId défini), on le préserve
      if (!this._initialArrondissementId) {
        this.patient.arrondissements_id = "null";
      }

      arrondissementService
        .getArrondissements(communeId)
        .then((res) => {
          this.arrondissements = res.data.data || res.data || [];
          // Restaurer l'arrondissement initial si disponible, puis réinitialiser la sauvegarde
          if (this._initialArrondissementId) {
            this.patient.arrondissements_id = this._initialArrondissementId;
            this._initialCommuneId = null;
            this._initialArrondissementId = null;
          }
        })
        .catch((error) => {
          console.error("Erreur chargement arrondissements:", error);
          this.arrondissements = [];
        });
    },

    onArrondissementSelect(arrondissementId) {
      if (!arrondissementId || arrondissementId === 'null' || arrondissementId === null) {
        this.quartiers = [];
        return;
      }
      quartierService
        .getQuartiers(arrondissementId)
        .then((res) => {
          this.quartiers = res.data.data || res.data || [];
        })
        .catch((error) => {
          console.error(error);
          this.quartiers = [];
        });
    },

    onInsuranceSelect(assuranceId) {
      if (!assuranceId) return;
      packService
        .getPackByAssurance(assuranceId)
        .then((res) => {
          console.log(res);
          this.packs = res.data.data;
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
/* Fond et carte globale */
.patients-create-page {
  padding: 0.75rem;
  background: radial-gradient(circle at top left, #f0f9ff 0, #f9fafb 40%, #ffffff 100%);
}

/* Centrer le formulaire sur les grands écrans */
.patients-create-page > .row {
  justify-content: center;
}

@media (min-width: 992px) {
  .patients-create-page .grid-margin {
    max-width: 1100px;
  }
}

@media (min-width: 576px) {
  .patients-create-page {
    padding: 1rem 1.25rem;
  }
}

.patients-form-card-shell {
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.16);
  background-color: #ffffff;
}

.patients-form-card-body {
  padding: 1.25rem 1rem;
}

@media (min-width: 768px) {
  .patients-form-card-body {
    padding: 1.75rem 1.5rem;
  }
}

/* Titre de page */
.patients-form-title {
  background-color: var(--clr-main, #011c61) !important;
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.2);
  border-radius: 0.85rem;
  border: none;
}

.patients-form-title-main {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.patients-form-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  background-color: rgba(15, 23, 42, 0.15);
}

.patients-form-title-icon i {
  font-size: 1.2rem;
}

.patients-form-title-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.patients-form-title-label {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.patients-form-title-subtitle {
  font-size: 0.82rem;
  opacity: 0.9;
  margin-top: 0.15rem;
}

/* Sections du formulaire */
.patients-form-section {
  margin-bottom: 1rem;
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.4);
  background-color: #f9fafb;
  padding: 0.9rem 0.9rem 0.75rem;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

@media (min-width: 768px) {
  .patients-form-section {
    padding: 1.1rem 1.25rem 0.9rem;
  }
}

.patients-form-section legend {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
  color: #0f172a;
  padding: 0.15rem 0.75rem;
  border-radius: 999px;
  background-color: rgba(2, 42, 138, 0.06);
}

.patients-form-section .form-group {
  margin-bottom: 0.75rem;
}

/* Champs de formulaire */
.form-control {
  padding: 0.45rem 0.65rem;
  border-radius: 0.5rem;
}

input,
.select.form-control {
  padding: 0.45rem 0.65rem !important;
}

select {
  cursor: pointer;
}

.form-control:focus {
  border-color: #022a8a;
  box-shadow: 0 0 0 0.12rem rgba(2, 42, 138, 0.25);
}

/* Messages d'erreur */
.error-message {
  color: #dc2626;
  font-size: 0.8rem;
  margin-top: 0.15rem;
}

.patients-form-actions {
  margin-top: 1.5rem;
}

.patients-form-actions .btn {
  min-width: 130px;
  border-radius: 999px;
  font-weight: 600;
}

.patients-form-actions .btn-primary {
  background-color: #022a8a;
  border-color: #022a8a;
}

.patients-form-actions .btn-primary:hover {
  background-color: #021c60;
  border-color: #021c60;
}
</style>
