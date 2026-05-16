<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-12 grid-margin">
        <h3 class="treatment-page-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3">
          <div class="treatment-page-title-main">
            <span class="treatment-page-title-icon" aria-hidden="true">
              <i class="mdi mdi-stethoscope"></i>
            </span>
            <div class="treatment-page-title-text">
              <span class="treatment-page-title-label">Traitement du patient</span>
              <span class="treatment-page-title-subtitle">
                Service de traitement :
                <b>{{ (movment && movment.services_name) ? movment.services_name : "chargement..." }}</b>
              </span>
            </div>
          </div>
        </h3>
      </div>
    </div>

    <div class="row">
      <div class="col-lg-12">
        <div class="card">
          <div class="card-body">
            <div class="row">
              <div class="col-lg-12">
                <div class="treatment-patient-banner">
                  <div class="treatment-patient-banner-left">
                    <span class="treatment-patient-banner-icon" aria-hidden="true">
                      <i class="mdi mdi-account-heart-outline"></i>
                    </span>
                    <div class="treatment-patient-banner-text">
                      <div class="treatment-patient-banner-title">
                        <span class="treatment-patient-banner-title-label">Patient</span>
                        <span v-if="treatmentSpinner" class="spinner-border spinner-border-sm text-light ml-2"
                          role="status" aria-label="Chargement"></span>
                      </div>
                      <div class="treatment-patient-banner-name">
                        <span class="treatment-patient-banner-name-main">
                          {{ (movment && (movment.lastname || movment.firstname)) ? (movment.lastname + ' ' +
                            movment.firstname) : '—' }}
                        </span>
                        <span class="treatment-patient-banner-ipp" v-if="movment && movment.ipp">
                          IPP : <b>{{ movment.ipp }}</b>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="treatment-patient-banner-meta">
                    <div class="treatment-patient-banner-meta-item">
                      <span class="treatment-patient-banner-meta-label">Arrivée</span>
                      <span class="badge badge-light treatment-patient-banner-badge">
                        {{ (movment && movment.human_arrival_date) ? movment.human_arrival_date : '—' }}
                      </span>
                    </div>
                    <div class="treatment-patient-banner-meta-item">
                      <span class="treatment-patient-banner-meta-label">Service</span>
                      <span class="badge badge-light treatment-patient-banner-badge">
                        {{ (movment && movment.services_name) ? movment.services_name : '—' }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- <div class="col-lg-3">
             <button @click = "switshService(movment.id)" class="btn btn-success btn-medpay-green"> Ajouter un service </button>

           </div>-->
            </div>
          </div>
        </div>
      </div>
    </div>
    <br />

    <!--  Includes Urgences Composments -->
    <div class="row" v-if="subComponent.urgence">
      <div class="col-lg-3">
        <UrgenceComponent :movment_id="movment_id" :services_id="movment.services_id"></UrgenceComponent>
      </div>

      <div class="col-lg-9">
        <div class="accordion" role="tablist">
          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-2 variant="secondary">Paramètres vitaux</b-button>
            </b-card-header>
            <b-collapse id="accordion-2" accordion="my-accordion" role="tabpanel">
              <b-card-body>
                <MeasurementComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </MeasurementComponent>

                <PatientHistoy v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </PatientHistoy>

                <AllergieComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </AllergieComponent>

                <LivestyleComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </LivestyleComponent>
              </b-card-body>
            </b-collapse>
          </b-card>

          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-1 variant="secondary">Ordonnances</b-button>
            </b-card-header>
            <b-collapse id="accordion-1" visible accordion="my-accordion" role="tabpanel">
              <ActsComponent :movment_id="movment_id" :services_id="movment.services_id"></ActsComponent>
            </b-collapse>
          </b-card>
        </div>
      </div>
    </div>

    <!-- consultation -->

    <div class="row" v-if="subComponent.consultation">
      <div class="col-lg-6">
        <div class="card p-0" style="font-size: 13px; overflow: auto">
          <div class="card-body p-0">
            <ConsultationComponent :movment_id="movment_id" :services_id="movment.services_id"></ConsultationComponent>
          </div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="accordion" role="tablist">
          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-2 variant="secondary">Paramètres vitaux</b-button>
            </b-card-header>
            <b-collapse id="accordion-2" accordion="my-accordion" role="tabpanel">
              <b-card-body>
                <MeasurementComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </MeasurementComponent>

                <PatientHistoy v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </PatientHistoy>

                <AllergieComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </AllergieComponent>

                <LivestyleComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </LivestyleComponent>
              </b-card-body>
            </b-collapse>
          </b-card>

          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-1 variant="secondary">Ordonnances</b-button>
            </b-card-header>
            <b-collapse id="accordion-1" visible accordion="my-accordion" role="tabpanel">
              <ActsComponent :movment_id="movment_id" :services_id="movment.services_id"></ActsComponent>
            </b-collapse>
          </b-card>
        </div>
      </div>
    </div>

    <!-- Inclusion des modules des services -->

    <div class="row" v-if="subComponent.laboratoire">
      <div class="col-lg-12">
        <LaboratoireComponent :movment_id="movment_id" :services_id="movment.services_id"></LaboratoireComponent>
      </div>
    </div>

    <div class="row" v-if="subComponent.imagerie">
      <div class="col-lg-12">
        <ImagerieComponent :movment_id="movment_id" :services_id="movment.services_id"></ImagerieComponent>
      </div>
    </div>

    <!--- Pédiatire -->
    <div class="row" v-if="subComponent.pediatrie">
      <div class="col-lg-4">
        <PediatrieComponent :movment_id="movment_id" :services_id="movment.services_id"></PediatrieComponent>
      </div>

      <div class="col-lg-8">
        <div class="accordion" role="tablist">
          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-2 variant="secondary">Paramètres vitaux</b-button>
            </b-card-header>
            <b-collapse id="accordion-2" accordion="my-accordion" role="tabpanel">
              <b-card-body>
                <MeasurementComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </MeasurementComponent>

                <PatientHistoy v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </PatientHistoy>

                <AllergieComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </AllergieComponent>

                <LivestyleComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </LivestyleComponent>
              </b-card-body>
            </b-collapse>
          </b-card>

          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-1 variant="secondary">Ordonnances</b-button>
            </b-card-header>
            <b-collapse id="accordion-1" visible accordion="my-accordion" role="tabpanel">
              <ActsComponent :movment_id="movment_id" :services_id="movment.services_id"></ActsComponent>
            </b-collapse>
          </b-card>
        </div>
      </div>
    </div>

    <!-- Martinité -->
    <div class="row" v-if="subComponent.maternite">
      <div class="col-lg-4">
        <MaterniteComponent :movment_id="movment_id" :services_id="movment.services_id"></MaterniteComponent>
      </div>

      <div class="col-lg-8">
        <div class="accordion" role="tablist">
          <!-- <b-card no-body class="mb-1">
      <b-card-header header-tag="header" class="p-0" role="tab">
        <b-button block v-b-toggle.accordion-2 variant="secondary">Paramètres vitaux</b-button>
      </b-card-header>
      <b-collapse id="accordion-2" accordion="my-accordion" role="tabpanel">
        <b-card-body>

         <MeasurementComponent
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</MeasurementComponent>

       <PatientHistoy
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</PatientHistoy>

     <AllergieComponent
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</AllergieComponent>

   <LivestyleComponent
  v-if="movment && movment.patients_id"
  :movment_id="movment_id"
  :services_id="movment.services_id"
  :patients_id="movment.patients_id">
</LivestyleComponent>

</b-card-body>
</b-collapse>
</b-card>-->

          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-1 variant="secondary">Ordonnances</b-button>
            </b-card-header>
            <b-collapse id="accordion-1" visible accordion="my-accordion" role="tabpanel">
              <ActsComponent :movment_id="movment_id" :services_id="movment.services_id"></ActsComponent>
            </b-collapse>
          </b-card>
        </div>
      </div>
    </div>

    <!--   Chiruregies -->
    <div class="row" v-if="subComponent.chirurgie">
      <div class="col-lg-4">
        <ChirurgieComponent :movment_id="movment_id" :services_id="movment.services_id"></ChirurgieComponent>
      </div>

      <div class="col-lg-8">
        <div class="accordion" role="tablist">
          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-2 variant="secondary">Paramètres vitaux</b-button>
            </b-card-header>
            <b-collapse id="accordion-2" accordion="my-accordion" role="tabpanel">
              <b-card-body>
                <MeasurementComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </MeasurementComponent>

                <PatientHistoy v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </PatientHistoy>

                <AllergieComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </AllergieComponent>

                <LivestyleComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </LivestyleComponent>
              </b-card-body>
            </b-collapse>
          </b-card>

          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-1 variant="secondary">Ordonnances</b-button>
            </b-card-header>
            <b-collapse id="accordion-1" visible accordion="my-accordion" role="tabpanel">
              <ActsComponent :movment_id="movment_id" :services_id="movment.services_id"></ActsComponent>
            </b-collapse>
          </b-card>
        </div>
      </div>
    </div>

    <!--- Infirmerie -->
    <div class="row" v-if="subComponent.infirmerie">
      <div class="col-lg-4">
        <InfirmerieComponent :movment_id="movment_id" :services_id="movment.services_id"></InfirmerieComponent>
      </div>

      <div class="col-lg-8">
        <div class="accordion" role="tablist">
          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-2 variant="secondary">Paramètres vitaux</b-button>
            </b-card-header>
            <b-collapse id="accordion-2" accordion="my-accordion" role="tabpanel">
              <b-card-body>
                <MeasurementComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </MeasurementComponent>

                <PatientHistoy v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </PatientHistoy>

                <AllergieComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </AllergieComponent>

                <LivestyleComponent v-if="movment && movment.patients_id" :movment_id="movment_id"
                  :services_id="movment.services_id" :patients_id="movment.patients_id">
                </LivestyleComponent>
              </b-card-body>
            </b-collapse>
          </b-card>

          <b-card no-body class="mb-1">
            <b-card-header header-tag="header" class="p-0" role="tab">
              <b-button block v-b-toggle.accordion-1 variant="secondary">Ordonnances</b-button>
            </b-card-header>
            <b-collapse id="accordion-1" visible accordion="my-accordion" role="tabpanel">
              <ActsComponent :movment_id="movment_id" :services_id="movment.services_id"></ActsComponent>
            </b-collapse>
          </b-card>
        </div>
      </div>
    </div>

    <div class="row mt-5">
      <div class="col-lg-12">
        <div class="mx-auto">
          <!-- <button @click="$router.go(-1)" type="button" class="btn btn-sm btn-danger btn-medpay-green-small  mr-2">
      Quitter
    </button>-->

          <!-- <button type="button" class="btn btn-secondary btn-medpay-green-small  mr-2 float-right"> Envoyer vers un autre services  </button>-->
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import AllergieComponent from "../module-movment/treatment/allergie";
import ActsComponent from "../module-movment/treatment/acts";
import PatientHistoy from "../module-movment/treatment/patientHistoy";
import LivestyleComponent from "../module-movment/treatment/livestyle";
import MeasurementComponent from "../module-movment/treatment/measurement";

import ConsultationComponent from "./treatment/consultation";
import ImagerieComponent from "./treatment/imagerie";
import PediatrieComponent from "./treatment/pediatrie";
import LaboratoireComponent from "./treatment/laboratoire";
import MaterniteComponent from "./treatment/maternite";
import ChirurgieComponent from "./treatment/chirurgie";
import InfirmerieComponent from "./treatment/infirmerie";
import UrgenceComponent from "./treatment/urgence";

import { useToast, POSITION } from "vue-toastification";
import Axios from "@/_services/caller.services";

export default {
  components: {
    ActsComponent,
    PatientHistoy,
    AllergieComponent,
    LivestyleComponent,
    MeasurementComponent,
    ConsultationComponent,
    ImagerieComponent,
    PediatrieComponent,
    LaboratoireComponent,
    MaterniteComponent,
    InfirmerieComponent,
    ChirurgieComponent,
    UrgenceComponent,
  },

  props: ["movment_id", "selectedModule"],

  data() {
    return {
      own_selectedModule: this.selectedModule,

      subComponent: {
        consultation: "",
        laboratoire: "",
        imagerie: "",
        pediatrie: "",
        maternite: "",
        chirurgie: "",
        infirmerie: "",
        urgence: "",
      },

      movment: {},
      services_id: "",
      treatmentSpinner: false,
      showServiceSlector: false,
      formErrors: {},
    };
  },
  mounted() {
    this.getMovemt();
  },

  methods: {
    loadSubCompoment() {
      const code = (this.own_selectedModule || "").toLowerCase().trim();

      // Reset all
      Object.keys(this.subComponent).forEach((key) => {
        this.subComponent[key] = false;
      });

      if (code.includes("consultation")) {
        this.subComponent.consultation = true;
      } else if (code.includes("laboratoire")) {
        this.subComponent.laboratoire = true;
      } else if (code.includes("imagerie")) {
        this.subComponent.imagerie = true;
      } else if (code.includes("pediatrie") || code.includes("pédiatrie")) {
        this.subComponent.pediatrie = true;
      } else if (code.includes("maternite") || code.includes("maternité")) {
        this.subComponent.maternite = true;
      } else if (code.includes("chirurgie")) {
        this.subComponent.chirurgie = true;
      } else if (code.includes("urgence")) {
        this.subComponent.urgence = true;
      } else if (code.includes("infirmerie")) {
        this.subComponent.infirmerie = true;
      } else {
        // Fallback: Si aucun code ne correspond, essayer avec le nom du service si disponible
        const name = (this.movment.services_name || "").toLowerCase();
        if (name.includes("consultation"))
          this.subComponent.consultation = true;
        else if (name.includes("laboratoire"))
          this.subComponent.laboratoire = true;
        else if (name.includes("imagerie")) this.subComponent.imagerie = true;
        else if (name.includes("pediatrie") || name.includes("pédiatrie"))
          this.subComponent.pediatrie = true;
        else if (name.includes("maternite") || name.includes("maternité"))
          this.subComponent.maternite = true;
        else if (name.includes("chirurgie")) this.subComponent.chirurgie = true;
        else if (name.includes("urgence")) this.subComponent.urgence = true;
        else if (name.includes("infirmerie"))
          this.subComponent.infirmerie = true;
        else {
          // Si toujours rien, on affiche le module de consultation par défaut car c'est le plus commun
          this.subComponent.consultation = true;
          console.warn(
            "Aucun module spécifique trouvé pour le service:",
            code,
            "| Nom:",
            name
          );
        }
      }
    },

    getMovemt() {
      this.treatmentSpinner = true;
      Axios.get("/movments/" + this.movment_id)
        .then((res) => {
          this.movment = res.data.data;
          // Correction du mapping : le backend renvoie active_services_id, mais le frontend attend services_id
          if (this.movment && this.movment.active_services_id) {
            this.movment.services_id = this.movment.active_services_id;
          }
          this.treatmentSpinner = false;
          this.own_selectedModule = this.movment.services_code;
          this.loadSubCompoment();
          console.log(this.movment);
        })
        .catch((error) => {
          console.error(error);
        });
    },

    out(id) {
      this.$router.push("/movments/finish/" + id);
    },
    switshService(id) {
      this.$router.push("/movments/switcher/" + id);
    },
  },
};
</script>

<style>
.treatment-page-title {
  background: linear-gradient(90deg, #011c61 0%, #0b2f8f 55%, #011c61 100%);
  box-shadow: 0 8px 20px rgba(1, 28, 97, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.treatment-page-title-main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.treatment-page-title-icon {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
}

.treatment-page-title-icon i {
  font-size: 20px;
  line-height: 1;
}

.treatment-page-title-text {
  display: flex;
  flex-direction: column;
}

.treatment-page-title-label {
  font-weight: 800;
  letter-spacing: 0.3px;
  text-transform: uppercase;
}

.treatment-page-title-subtitle {
  display: block;
  opacity: 0.9;
  font-weight: 500;
  font-size: 0.95rem;
}

.treatment-patient-banner {
  background: linear-gradient(135deg, #0b2f8f 0%, #011c61 55%, #0b2f8f 100%);
  color: #ffffff;
  border-radius: 14px;
  padding: 14px 16px;
  box-shadow: 0 10px 24px rgba(1, 28, 97, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.treatment-patient-banner-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 260px;
}

.treatment-patient-banner-icon {
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
}

.treatment-patient-banner-icon i {
  font-size: 22px;
  line-height: 1;
}

.treatment-patient-banner-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.treatment-patient-banner-title-label {
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.35px;
  opacity: 0.95;
}

.treatment-patient-banner-name {
  margin-top: 2px;
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.treatment-patient-banner-name-main {
  font-weight: 800;
  font-size: 1.05rem;
}

.treatment-patient-banner-ipp {
  opacity: 0.95;
}

.treatment-patient-banner-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.treatment-patient-banner-meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 160px;
}

.treatment-patient-banner-meta-label {
  font-size: 0.78rem;
  opacity: 0.85;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  font-weight: 700;
}

.treatment-patient-banner-badge {
  border-radius: 999px;
  padding: 8px 12px;
  font-weight: 700;
  color: #011c61;
  background: rgba(255, 255, 255, 0.92) !important;
  box-shadow: inset 0 0 0 1px rgba(1, 28, 97, 0.08);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.addbtn {
  padding: 0px 5px;
  background-color: #011c61;
}
</style>
