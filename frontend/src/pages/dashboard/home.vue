<template>
  <section class="dashboard pb-5">
    <div class="page-header">
      <nav aria-label="breadcrumb"></nav>
    </div>
    <div class="row mb-4">
      <div v-if="hasPermission('Voir_module_patient')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/patients/list" class="card-link">
            <img 
              src="@/assets/images/patients.png" 
              class="module-icon mt-3 mb-2" 
              alt="Patients"
            />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Patients</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img 
            src="@/assets/images/patients.png" 
            class="module-icon mt-3 mb-2 disabled-icon" 
            alt="Patients"
          />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Patients</h6>
          </div>
        </div>
      </div>
      <div v-if="hasPermission('Voir_module_mouvement') || hasPermission('voir_module_movment')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/movments/list" class="card-link">
            <img 
              src="@/assets/images/movment.png" 
              class="module-icon mt-3 mb-2" 
              alt="Mouvements"
            />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Mouvements</h6>
            </div>
          </router-link>
        </div>
      </div>

      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img 
            src="@/assets/images/movment.png" 
            class="module-icon mt-3 mb-2 disabled-icon" 
            alt="Mouvements"
          />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Mouvements</h6>
          </div>
        </div>
      </div>

      <div v-if="hasPermission('Voir_module_Service') || hasPermission('voir_module_medicalservices')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/medical-services/urgences" class="card-link">
            <img src="@/assets/images/actsmedicaux.png" class="module-icon mt-3 mb-2" alt="Services Médicaux" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Services Médicaux</h6>
            </div>
          </router-link>
        </div>
      </div>

      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img 
            src="@/assets/images/actsmedicaux.png" 
            class="module-icon mt-3 mb-2 disabled-icon" 
            alt="Services Médicaux"
          />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Services Médicaux</h6>
          </div>
        </div>
      </div>

      <div v-if="hasPermission('Voir_module_Ressources')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/grh/list" class="card-link">
            <img src="@/assets/images/teamwork.png" class="module-icon mt-3 mb-2" alt="Ressources Humaines" />
            <div class="px-2 py-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Ressources Humaines</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/teamwork.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Ressources Humaines" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Ressources Humaines</h6>
          </div>
        </div>
      </div>
<!-- v-if="hasPermission('Voir_module_pharmacie')" -->
      <div v-if="hasPermission('Voir_module_pharmacie')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <button @click="selectCashRegisterP" class="bien w-100 h-100 border-0 bg-transparent p-0">
            <img src="@/assets/images/pharmacie.png" class="module-icon mt-3 mb-2" alt="Pharmacies" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Pharmacies</h6>
            </div>
          </button>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/pharmacie.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Pharmacies" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Pharmacies</h6>
          </div>
        </div>
      </div>
<!-- v-if="hasPermission('Voir_module_caisse')" -->
      <div v-if="hasPermission('Voir_module_cash')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <button @click="selectCashRegisterA" class="bien w-100 h-100 border-0 bg-transparent p-0">
            <img src="@/assets/images/treasury.png" class="module-icon mt-3 mb-2" alt="Caisses" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Caisses</h6>
            </div>
          </button>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/treasury.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Caisses" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Caisses</h6>
          </div>
        </div>
      </div>
  
    </div>
    <div class="row mb-4">
      <!-- v-if="hasPermission('Voir_module_facturation')" -->
      <div v-if="hasPermission('Voir_module_payment')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/service/facturation" class="card-link">
            <img src="@/assets/images/facture.png" class="module-icon mt-3 mb-2" alt="Facturations" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Facturations</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/facture.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Facturations" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Facturations</h6>
          </div>
        </div>
      </div>
      <!-- Permission temporairement désactivée -->
<!-- <div class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
  <div class="card card-img-holder text-black text-center module-card">
    <router-link to="/hospitalization/bed/list" class="card-link">
      <img src="@/assets/images/hopital.png" class="module-icon mt-3 mb-2" alt="Hospitalisations" />
      <div class="p-2 text-center">
        <h6 class="font-weight-bold text-black module-title">Hospitalisations</h6>
      </div>
    </router-link>
  </div>
</div> -->
      <div v-if="hasPermission('Voir_module_hospitalisation')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/hospitalization/bed/list" class="card-link">
            <img src="@/assets/images/hopital.png" class="module-icon mt-3 mb-2" alt="Hospitalisations" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Hospitalisations</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/hopital.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Hospitalisations" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Hospitalisations</h6>
          </div>
        </div>
      </div>

       <!-- v-if="hasPermission('Voir_module_Recouvrement')" -->
      <div v-if="hasPermission('Voir_module_Recouvrement')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/rembourse_recouvre/recouvrement_patient" class="card-link">
            <img src="@/assets/images/money-flow.png" class="module-icon mt-3 mb-2" alt="Recouvrements" />
            <div class="px-2 py-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Recouvrements et Remboursements</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/money-flow.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Recouvrements" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Recouvrements et Remboursements</h6>
          </div>
        </div>
      </div>

      <!-- v-if="hasPermission('Voir_module_stock')" -->
      <div v-if="hasPermission('Voir_module_stock')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/medicaments/list" class="card-link">
            <img src="@/assets/images/package.png" class="module-icon mt-3 mb-2" alt="Stocks" />
            <div class="px-2 py-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Stocks / Consommables</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/package.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Stocks" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Stocks / Consommables</h6>
          </div>
        </div>
      </div>
     
      <!-- v-if="hasPermission('Voir_module_assurance')" -->
      <div v-if="hasPermission('Voir_module_assurance')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="priseencharge/list" class="card-link">
            <img src="@/assets/images/assurancee.png" class="module-icon mt-3 mb-2" alt="Assurances" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Assurances</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/assurancee.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Assurances" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Assurances</h6>
          </div>
        </div>
      </div>
<!-- v-if="hasPermission('Voir_module_rendezvous')" -->
      <div v-if="hasPermission('Voir_module_rendezvous')"  class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center module-card">
          <router-link to="/rendezvous/planning" class="card-link">
            <img src="@/assets/images/calendrier.png" class="module-icon mt-3 mb-2" alt="Rendez-vous" />
            <div class="p-2 text-center">
              <h6 class="font-weight-bold text-black module-title">Rendez-vous</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/calendrier.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Rendez-vous" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Rendez-vous</h6>
          </div>
        </div>
      </div>
     
    </div>

    <div class="row mb-2">
      <!-- v-if="hasPermission('Voir_module_Rapport')" -->
      <div v-if="hasPermission('Voir_module_Rapport')"  class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-center module-card" style="background-color: #011c61 !important;">
          <router-link to="/rapport_statistique/list" class="card-link">
            <img src="@/assets/images/data-report.png" class="module-icon mt-3 mb-2" alt="Rapports" style="filter: brightness(0) invert(1);" />
            <div class="py-2 px-2 text-center">
              <h6 class="font-weight-bold text-white module-title">Rapports et Statistiques</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/data-report.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Rapports" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Rapports et Statistiques</h6>
          </div>
        </div>
      </div>

      <div v-if="hasPermission('Voir_module_Configuration')" class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3">
        <div class="card card-img-holder text-black text-center bg-danger module-card">
          <router-link :to="hasPermission('voir_module_stock') ? '/configuration/store/list' : '/payement/configuration'" class="card-link">
            <img src="@/assets/images/parametrage.png" class="module-icon mt-3 mb-2" alt="Configuration" />
            <div class="px-2 py-2 text-center">
              <h6 class="font-weight-bold text-white module-title">Configuration et Paramétrage</h6>
            </div>
          </router-link>
        </div>
      </div>
      <div v-else class="col-6 col-sm-4 col-md-3 col-lg-2 mb-3 disabled-module">
        <div class="card card-img-holder text-black text-center module-card">
          <img src="@/assets/images/parametrage.png" class="module-icon mt-3 mb-2 disabled-icon" alt="Configuration" />
          <div class="p-2 text-center">
            <h6 class="font-weight-bold text-black module-title">Configuration et Paramétrage</h6>
          </div>
        </div>
      </div>
    </div>
    <UiModal
      ref="selectCashPrestationModal"
      :title="'Choisir une caisse'"
      header-bg-variant="primary"
      header-text-variant="light"
      centered
      @hidden="onModalHidden"
    >
      <form class="forms-sample">
        <div class="form-group">
          <label for="cashRegisterSelectA">Caisses <span class="text-danger">*</span></label>
          <UiSelect
            v-model="selectedCashRegisterA"
            class="form-control form-control-lg"
            id="cashRegisterSelectA"
          >
            <option value="">Sélectionner</option>
            <option v-for="cashRegister in listCashRegisterA" :value="cashRegister.id" :key="cashRegister.id">
              {{ cashRegister.designation }}
            </option>
          </UiSelect>
        </div>
      </form>

      <template #footer>
        <UiButton variant="outline-primary" @click="closeActiveModal">Annuler</UiButton>
        <UiButton variant="primary" @click="chooseCashRegisterA">Continuer</UiButton>
      </template>
    </UiModal>

    <UiModal
      ref="selectCashPharmacieModal"
      :title="'Choisir une caisse'"
      header-bg-variant="primary"
      header-text-variant="light"
      centered
      @hidden="onModalHidden"
    >
      <form class="forms-sample">
        <div class="form-group">
          <label for="cashRegisterSelectP">Caisses <span class="text-danger">*</span></label>
          <UiSelect
            v-model="selectedCashRegisterP"
            class="form-control form-control-lg"
            id="cashRegisterSelectP"
          >
            <option value="">Sélectionner</option>
            <option v-for="cashRegister in listCashRegisterP" :value="cashRegister.id" :key="cashRegister.id">
              {{ cashRegister.designation }}
            </option>
          </UiSelect>
        </div>
      </form>

      <template #footer>
        <UiButton variant="outline-primary" @click="closeActiveModal">Annuler</UiButton>
        <UiButton variant="primary" @click="chooseCashRegisterP">Continuer</UiButton>
      </template>
    </UiModal>
  </section>
</template>

<script>
import { useToast, POSITION } from "vue-toastification";
import { caisseService } from "@/_services";
import UiModal from "@/ui/UiModal.vue";
import UiSelect from "@/ui/UiSelect.vue";
import UiButton from "@/ui/UiButton.vue";

export default {
  name: "acceuil",
  components: {
    UiModal,
    UiSelect,
    UiButton,
  },
  data() {
    return {
      time1: null,
      selectedCashRegisterA: "",
      selectedCashRegisterP: "",
      listCashRegister: [],
      listCashRegisterA: [],
      listCashRegisterP: [],
      activeModal: null,
      pendingRoute: null,
      // permission: JSON.parse(localStorage.getItem("permission")),
      user: JSON.parse(localStorage.getItem("user")),
      permission: JSON.parse(localStorage.getItem("permission")) || [], // Initialisation avec un tableau vide
      // accessToken: JSON.parse(localStorage.getItem("access_token")) || null,
    };
  },
  
  watch: {
    $route(to) {
      if (to.query.selectCaisse) {
        this.checkDirectCaisseSelection();
      }
    }
  },

  mounted() {
    this.checkDirectCaisseSelection();
  },

  methods: {
    checkDirectCaisseSelection() {
      const type = this.$route.query.selectCaisse;
      if (type === "A") {
        this.selectCashRegisterA();
        // Nettoyer l'URL pour éviter de rouvrir le modal inutilement
        this.$router.replace({ query: {} }).catch(() => {});
      } else if (type === "P") {
        this.selectCashRegisterP();
        this.$router.replace({ query: {} }).catch(() => {});
      }
    },

    hasPermission(permission) {
      if (!this.permission) return false;
      // Comparaison insensible à la casse
      const permissionLower = permission.toLowerCase();
      return this.permission.some(p => p.toLowerCase() === permissionLower);
    },

    // Méthode pour charger les caisses de manière lazy
    loadCashRegisters() {
      // Si les listes sont déjà chargées, ne pas refaire l'appel
      if (this.listCashRegisterA.length > 0 || this.listCashRegisterP.length > 0) {
        return Promise.resolve();
      }

      return caisseService
        .getAllCaisse()
        .then((response) => {
          console.log(response.data.data);
          this.listCashRegister = response.data.data;

          this.listCashRegisterA = this.listCashRegister.filter(
            (item) => item.type == "A"
          );
          this.listCashRegisterP = this.listCashRegister.filter(
            (item) => item.type == "P"
          );
        })
        .catch((error) => {
          console.log(error);
        });
    },

    selectCashRegisterA() {
      const user_id = this.user.id;
      
      // Charger les caisses seulement quand on ouvre le modal
      this.loadCashRegisters().then(() => {
        this.activeModal = "A";
        this.$refs.selectCashPrestationModal.show();
      });
    },

    selectCashRegisterP() {
      const user_id = this.user.id;
      
      // Charger les caisses seulement quand on ouvre le modal
      this.loadCashRegisters().then(() => {
        this.activeModal = "P";
        this.$refs.selectCashPharmacieModal.show();
      });
    },

    chooseCashRegisterA() {
      if (this.selectedCashRegisterA == "") {
        this.$toast.error("Selectionnez une caisse !", {
          position: "top-right",
          timeout: 3000,
          style: {
            background: "#ff0000", // Couleur de fond rouge pour l'erreur
            color: "#fff", // Couleur du texte
            fontWeight: "bold",
          },
        });
      } else {
        console.log("this.selectedCashRegister");
        console.log(this.selectedCashRegisterA);

        const user_id = this.user.id;
        caisseService
          .chooseCashRegister(this.selectedCashRegisterA, user_id)
          .then((response) => {
            console.log("Caisse selectionnée");
            console.log(response.data.data);

            // Remplacez '/nouvelle-page' par le chemin de la page vers laquelle vous souhaitez rediriger.
            this.$toast.success("Caisse selectionnée avec succès !", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "10px",
                backgroundColor: "#f0f0f0",
                color: "#333",
                fontWeight: "bold",
              },
            });

            // Fermer le modal d'abord, puis router sur l'event hidden (évite backdrop restant)
            this.pendingRoute = "/caisse/payement?type=A&cashRegisterID=" + this.selectedCashRegisterA;
            this.activeModal = "A";
            this.$refs.selectCashPrestationModal.hide();
            // this.listCashRegisterCashier = response.data.data;
          })
          .catch((error) => {
            console.log(error);

            if (error.response.status == 422 && error.response.data.error) {
              this.$toast.error(error.response.data.error, {
                position: "top-right",
                timeout: 3000,
                style: {
                  background: "#ff0000",
                  color: "#fff",
                  fontWeight: "bold",
                },
              });
            } else {
              // Gérez d'autres erreurs ici
              console.error("Une erreur inattendue s'est produite :", error);
            }

          });
      }
    },


    chooseCashRegisterP() {
      if (this.selectedCashRegisterP == "") {
        this.$toast.error("Selectionnez une caisse !", {
          position: "top-right",
          timeout: 3000,
          style: {
            background: "#ff0000", // Couleur de fond rouge pour l'erreur
            color: "#fff", // Couleur du texte
            fontWeight: "bold",
          },
        });
      } else {
        const user_id = this.user.id;
        caisseService
          .chooseCashRegister(this.selectedCashRegisterP, user_id)
          .then((response) => {
            console.log("Caisse selectionnée");
            console.log(response.data.data);

            // Remplacez '/nouvelle-page' par le chemin de la page vers laquelle vous souhaitez rediriger.
            this.$toast.success("Caisse selectionnée avec succès !", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "10px",
                backgroundColor: "#f0f0f0",
                color: "#333",
                fontWeight: "bold",
              },
            });

            // Fermer le modal d'abord, puis router sur l'event hidden (évite backdrop restant)
            this.pendingRoute = "/pharmacy/sale?type=P&cashRegisterID=" + this.selectedCashRegisterP;
            this.activeModal = "P";
            this.$refs.selectCashPharmacieModal.hide();
            // this.listCashRegisterCashier = response.data.data;
          })
          .catch((error) => {
            console.log(error);

            if (error.response.status == 422 && error.response.data.error) {
              this.$toast.error(error.response.data.error, {
                position: "top-right",
                timeout: 3000,
                style: {
                  background: "#ff0000",
                  color: "#fff",
                  fontWeight: "bold",
                },
              });
            } else {
              // Gérez d'autres erreurs ici
              console.error("Une erreur inattendue s'est produite :", error);
            }

          });
      }
    },
    closeActiveModal() {
      if (this.activeModal === "A") {
        this.$refs.selectCashPrestationModal.hide("cancel");
      } else if (this.activeModal === "P") {
        this.$refs.selectCashPharmacieModal.hide("cancel");
      }
    },
    onModalHidden() {
      const route = this.pendingRoute;
      this.pendingRoute = null;
      this.activeModal = null;
      if (route) {
        this.$router.push(route);
      }
    },
  },
};
</script>
<!-- <script>
export default {
  name: "acceuil",
  data() {
    return {
      time1: null,
      user: null,
    };
  },
  mounted() {
    this.fetchUserFromLocalStorage();
  },
  computed: {
    isUserRoleAdmin() {
      return (id) => this.user && this.user.role_id && this.user.role_id === id;
    },
  },
  methods: {
    fetchUserFromLocalStorage() {
      const user = localStorage.getItem("user");
      if (user) {
        this.user = JSON.parse(user);
      }
    },
  },
};
</script> -->

<style scoped>
/* Styles pour les cartes de modules */
.module-card {
  position: relative;
  min-height: 130px;
  border-radius: 0.9rem;
  border: 1px solid var(--app-border-color);
  background: #ffffff;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease,
    background-color 0.2s ease;
  cursor: pointer;
  overflow: hidden;
}

.module-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-top: 3px solid rgba(var(--clr-main-rgb), 0.9);
  border-radius: inherit;
  pointer-events: none;
}

.module-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.18);
  border-color: rgba(var(--clr-main-rgb), 0.85);
}

/* Cartes accentuées (Rapports, Configuration) conservent leur fond */
.module-card.bg-success,
.module-card.bg-danger {
  box-shadow: 0 16px 35px rgba(0, 0, 0, 0.2);
  border: none;
}

.module-icon {
  width: 54px;
  max-width: 64px;
  height: 54px;
  border-radius: 999px;
  background: rgba(var(--clr-main-rgb), 0.06);
  padding: 10px;
  display: block;
  margin: 0.25rem auto 0.5rem;
}

.module-card.bg-success .module-icon,
.module-card.bg-danger .module-icon {
  background: rgba(255, 255, 255, 0.16);
}

.module-title {
  font-size: 0.9rem;
  line-height: 1.3;
  word-wrap: break-word;
  margin-bottom: 0;
}

.card-link {
  text-decoration: none;
  color: inherit;
  display: block;
  height: 100%;
  padding-bottom: 0.5rem;
}

.card-link:hover {
  text-decoration: none;
  color: inherit;
}

.text-black:hover {
  transition: background-color 0.2s ease;
  background: rgba(var(--clr-main-rgb), 0.06);
}

.bien {
  border: none;
  background: transparent;
  transition: background 0.2s ease;
  width: 100%;
  height: 100%;
  padding: 0;
}

.bien:hover {
  background: rgba(var(--clr-main-rgb), 0.06);
}

.disabled-module {
  opacity: 0.55;
  pointer-events: none;
  filter: grayscale(0.5);
}

.disabled-icon {
  opacity: 0.6;
}

/* Responsive styles */
@media (max-width: 575.98px) {
  .module-card {
    min-height: 120px;
  }
  
  .module-icon {
    width: 48px;
    height: 48px;
  }
  
  .module-title {
    font-size: 0.75rem;
    padding: 0.25rem;
  }
  
  .dashboard {
    padding: 0.5rem;
  }
}

@media (min-width: 576px) and (max-width: 767.98px) {
  .module-card {
    min-height: 125px;
  }
  
  .module-icon {
    width: 28%;
    max-width: 55px;
  }
  
  .module-title {
    font-size: 0.85rem;
  }
}

@media (min-width: 768px) and (max-width: 991.98px) {
  .module-card {
    min-height: 130px;
  }
  
  .module-icon {
    width: 26%;
    max-width: 58px;
  }
}

@media (min-width: 992px) {
  .module-card {
    min-height: 130px;
  }
}

/* Amélioration des modals pour mobile */
@media (max-width: 575.98px) {
  .modal-dialog {
    margin: 0.5rem;
  }
  
  .modal-content {
    border-radius: 0.5rem;
  }
  
  .modal-header h5 {
    font-size: 1rem;
  }
  
  .form-control-lg {
    font-size: 1rem;
    padding: 0.5rem;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .modal-footer .btn {
    width: 100%;
    margin: 0.25rem 0;
  }
}

/* Amélioration pour tablettes */
@media (min-width: 576px) and (max-width: 991.98px) {
  .modal-dialog {
    max-width: 500px;
  }
}
</style>
