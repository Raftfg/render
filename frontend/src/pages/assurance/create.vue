<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card">
          <div class="card-body">
            <div class="role-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div class="mb-3 mb-md-0">
                <h3 class="role-title mb-1" style="color: #011c61; font-weight: 700;">
                  Ajouter des packs à l'assurance <strong style="text-transform: uppercase;">{{ insurance.name }}</strong>
                </h3>
                <p class="role-subtitle mb-0 text-muted">
                  Configurez les nouveaux packs pour cette compagnie d'assurance.
                </p>
              </div>
              <div class="text-md-right">
                <button @click="cancelForm" type="button" class="btn btn-light d-inline-flex align-items-center rounded-pill">
                  <i class="mdi mdi-arrow-left mr-2"></i>
                  Retour
                </button>
              </div>
            </div>
            <form @submit.prevent="submitForm" class="forms-sample row">
              <div class="col-md-12">
                <!-- <div class="row">
                  <div class="form-group form-controls col-md-5">
                    <label for="store">Assurance<span style="color: red">*</span></label>
                    <select class="form-control" v-model="selectedAssurance" style="text-transform: uppercase" >
                      <option value="" selected disabled>Sélectionner une assurance</option>
                      <option  v-for="insurance in insurances" :value="insurance.uuid" :key="insurance.uuid"
                        style="text-transform: uppercase">
                        {{ insurance.name }}
                      </option>
                      <small v-if="errors && errors.insurances_id" class="text-danger">{{ errors.insurances_id[0]
                      }}</small>
                    </select>

                  </div>
                </div> -->
                <div class="">
                  <div class="supply-product-container mt-3">
                    <div class="table-responsive">
                      <table class="table table-borderless customize-table">
                        <thead>
                          <tr>
                            <th class="pl-0" style="width: 55%;">
                              <div class="role-badge py-2 px-3 rounded shadow-sm text-center text-white" 
                                   style="background-color: #011c61; font-weight: 600; text-transform: uppercase; font-size: 0.85rem;">
                                Nom du Pack <span class="text-danger">*</span>
                              </div>
                            </th>
                            <th style="width: 35%;">
                              <div class="role-badge py-2 px-3 rounded shadow-sm text-center text-white" 
                                   style="background-color: #011c61; font-weight: 600; text-transform: uppercase; font-size: 0.85rem;">
                                Pourcentage <span class="text-danger">*</span>
                              </div>
                            </th>
                            <th class="pr-0 text-right" style="width: 10%;">
                              <button @click="addNewRow" type="button" class="btn role-primary-btn btn-sm shadow-sm rounded-circle p-0 d-inline-flex align-items-center justify-content-center" 
                                      style="width: 35px; height: 35px;">
                                <i class="fa fa-plus"></i>
                              </button>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(pack, index) in packs" :key="index" class="pack-row">
                            <td class="pl-0 py-3">
                              <input v-model="pack.designation" type="text" class="form-control custom-input" 
                                     :placeholder="'Ex: Pack Premium ' + (index + 1)">
                              <small v-if="errors && errors.packs && errors.packs[index] && errors.packs[index].designation" 
                                     class="text-danger mt-1 d-block">{{ errors.packs[index].designation[0] }}</small>
                            </td>
                            <td class="py-3">
                              <div class="input-group">
                                <input v-model="pack.percentage" type="number" class="form-control custom-input" 
                                       placeholder="0">
                                <div class="input-group-append">
                                  <span class="input-group-text bg-white border-left-0 custom-append">%</span>
                                </div>
                              </div>
                              <small v-if="errors && errors.packs && errors.packs[index] && errors.packs[index].percentage" 
                                     class="text-danger mt-1 d-block">{{ errors.packs[index].percentage[0] }}</small>
                            </td>
                            <td class="pr-0 py-3 text-right">
                              <button @click="removeRow(index)" type="button" 
                                      class="btn btn-outline-danger btn-sm remove-btn shadow-sm rounded-circle p-0 d-inline-flex align-items-center justify-content-center" 
                                      :disabled="packs.length === 1"
                                      style="width: 35px; height: 35px;">
                                <i class="fa fa-minus"></i>
                              </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div v-if="errors && (errors.message || errors.insurances_id)" class="alert alert-danger mt-3 rounded-lg shadow-sm border-0">
                      <div class="d-flex align-items-center">
                        <i class="mdi mdi-alert-circle mr-2" style="font-size: 1.2rem;"></i>
                        <div>
                          <p v-if="errors.message" class="mb-0 font-weight-bold">{{ errors.message }}</p>
                          <p v-if="errors.insurances_id" class="mb-0">{{ errors.insurances_id[0] }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="d-flex justify-content-between col-12 flex-row">
                <button @click="cancelForm" type="button" class="btn btn-light rounded-pill px-4 font-weight-bold shadow-sm">
                  Annuler
                </button>

                <button type="submit" class="btn role-primary-btn rounded-pill px-5 font-weight-bold">
                  Enregistrer
                </button>

                <!-- Affichez les erreurs générales du formulaire -->

              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { packService } from "@/_services";
import { insuranceService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "create",
  props: ["uuid"],
  data() {
    return {
      selectedAssurance: '',
      packs: [], // Ajout d'une ligne par défaut
      insurances: [],
      insurance: "",
      errors: null,
      insurances_id: "",
    };
  },
  mounted() {
    console.log(this);
    insuranceService
      .getAllInsurances()
      .then((res) => {
        this.insurances = res.data.data;
        // Ajout d'une ligne par défaut au chargement initial
        this.addNewRow();
      })
      .catch((error) => {
        console.log(error);
      });

    insuranceService.getInsurance(this.uuid).then((res) => {
      this.insurance = res.data.data;
      this.selectedAssurance = this.insurance.uuid;
    });
  },
  methods: {
    addNewRow() {
      this.packs.push({ designation: '', percentage: '' });
    },
    removeRow(index) {
      this.packs.splice(index, 1);
    },
    // Nouvelle méthode pour ajouter un pack
    addPack(pack) {
      this.packs.push(pack);
    },
    submitForm() {
      // Réinitialisez les erreurs avant la soumission du formulaire
      this.errors = null;
      // Afficher les données avant l'envoi
      console.log('Données avant l\'envoi:', {
        insurances_id: this.selectedAssurance,
        packs: this.packs,

      });
      if (!this.selectedAssurance) {
        // Affichez une erreur si l'assurance n'est pas sélectionnée
        this.errors = { message: 'Veuillez sélectionner une assurance' };
        return;
      }

      // Vérifiez que chaque pack a une désignation et un pourcentage
      const missingFields = this.packs.some((pack) => !pack.designation || !pack.percentage);

      if (missingFields) {
        this.errors = { message: 'Veuillez remplir tous les champs pour les packs (désignation et pourcentage)' };
        return;
      }
      const formData = {

        insurances_id: this.selectedAssurance,
        packs: this.packs,
      };

      // Utilisez votre service pour envoyer les données au backend
      packService
        .addPack(formData)
        .then(response => {
          // Traitez la réponse du backend si nécessaire
          console.log('Packs ajoutés avec succès !', response);

          // Ajoutez le pack à l'array après l'ajout réussi
          this.addPack(response.data); // Assurez-vous que votre backend renvoie les données du pack nouvellement ajouté
          // Rediriger vers "/pack/list"

          this.$router.push("/assurance/detail/" + this.selectedAssurance);
          this.$toast.success("Enregistement effectué avec succès !", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              fontWeight: "bold",
            },
          });
        })
        .catch(error => {
          // Affichez l'erreur dans la console pour déboguer
          console.error('Erreur lors de l\'ajout des packs :', error);

          // Mettez à jour les erreurs avec les détails de l'erreur si disponibles
          this.errors = error.response && error.response.data ? error.response.data.errors : { message: 'Une erreur s\'est produite lors de l\'ajout des packs' };
        });
    },
    cancelForm() {
      // Add logic to cancel the form if needed
      this.$router.push("/assurance/detail/" + this.selectedAssurance);
    },
    resetForm() {
      // Reset form data
      this.selectedAssurance = '';
      this.packs = [];
      // Ajout d'une ligne par défaut après la réinitialisation du formulaire
      this.addNewRow();
    },
  },
};
</script>
<style>
.card .card-title {
  text-transform: none;
}

.form-control.custom-input {
  padding: 12px 15px;
  border-radius: 8px !important;
  border: 1px solid #e0e0e0;
  height: auto !important;
  transition: all 0.2s ease;
  font-size: 0.95rem;
}

.custom-append {
  border-radius: 0 8px 8px 0 !important;
  border-color: #e0e0e0;
  color: #6c757d;
  font-weight: 600;
}

.form-control.custom-input:focus {
  border-color: #011c61;
  box-shadow: 0 0 0 0.2rem rgba(1, 28, 97, 0.1);
  background-color: #f8f9ff;
}

.customize-table thead th {
  border: none;
  padding-bottom: 20px;
}

.pack-row {
  transition: transform 0.2s ease;
}

.pack-row:hover {
  background-color: #fafbfc;
}

.role-primary-btn {
  background-color: #011c61;
  border-color: #011c61;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 4px 10px rgba(1, 28, 97, 0.25);
  transition: all 0.2s ease;
}

.role-primary-btn:hover:not(:disabled) {
  background-color: #022a8a;
  border-color: #022a8a;
  transform: translateY(-1px);
  color: #fff;
  box-shadow: 0 6px 15px rgba(1, 28, 97, 0.3);
}

.remove-btn {
  transition: all 0.2s ease;
  border-width: 1.5px;
}

.remove-btn:hover:not(:disabled) {
  background-color: #dc3545;
  color: white;
  transform: rotate(90deg) scale(1.1);
}

.remove-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
  border-color: #dee2e6;
  color: #dee2e6;
}

.alert-danger {
  background-color: #fff5f5;
  color: #c53030;
  border-left: 4px solid #fc8181 !important;
}


</style>
