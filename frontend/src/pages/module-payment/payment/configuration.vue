<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 col-md-12 grid-margin">
        <div class="card">
          <div class="card-body">

            <div class="user-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
              <div>
                <h3 class="user-title mb-1" style="color: #011c61; font-weight: 700;">Liste des signataires</h3>
                <p class="user-subtitle mb-0 text-muted">Gestion des signataires au niveau des caisses.</p>
              </div>
              <div class="mt-3 mt-md-0">
                <button type="submit" class="btn user-primary-btn" data-toggle="modal" data-target="#facturePatient">
                  <i class="mdi mdi-plus-circle-outline mr-1"></i> Ajouter un signataire
                </button>
              </div>
            </div>

            <div class="table-responsive py-1">
              <table id="order-listing" ref="myTableSignataire" class="table table-bordered">
                <thead>
                  <tr>
                    <th style="width: 1%; text-align:left">#</th>
                    <th style="width: 30%;">Type de document</th>
                    <th style="width: 30%;">Utilisateur</th>
                    <th style="width: 20%;">titre</th>
                    <th style="width: 9%;">Statut</th>
                    <th style="text-align: center !important;width: 10%;">Action</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="(signataire, index) in signataires" :key="signataire.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ signataire.type_document }}</td>
                    <!-- <td> {{ getNomUser(signataire.user_id) }}</td> -->
                    <td>{{ signataire.name }} {{ signataire.prenom }}</td>

                    <td>{{ signataire.titre }}</td>
                    <!-- <td>{{ signataire.statut }}</td> -->


                    <td>
                      <label v-if="signataire.statut == 'Actif'" style="
                          font-size: 10px !important;
                          border-radius: 20px !important;
                          display: inline-block;
                          padding: 5px;
                        " class="badge badge-gradient-success font-weight-bold text-white text-center border-rounded">
                        Actif

                      </label>
                      <label v-else-if="signataire.statut == 'Inactif'" style="
                          font-size: 10px !important;
                          border-radius: 20px !important;
                          padding: 5px;
                        " class="badge badge-gradient-danger font-weight-bold text-white text-center border-rounded ">
                        Inactif
                      </label>
                    </td>

                    <!-- <td><label style="font-size : 11px !important"
                            class="badge badge-gradient-danger font-weight-bold text-white text-center  border-rounded rounded-pill">NON</label>
                        </td> -->

                    <td class="" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button id="btnGroupDrop1" type="" style="padding: 0px 10px; border-radius: 999px;" class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                          <i class="mdi mdi-cogs"></i>
                        </button>
                        <div class="dropdown-menu action-button-div" aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%); border-radius: 8px;">

                          <button @click="preparingForSignataireUpdate(signataire.id)"
                            class="dropdown-item text-dark font-weight-bold py-2" data-toggle="modal"
                            data-target="#updateSignataireModal">
                            <i class="mdi mdi-pencil-outline text-primary mr-2"></i> Modifier
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

            </div>
            <div v-if="indexSpinner" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
              role="status">
              <span class="sr-only">Loading...</span>
            </div>

          </div>
        </div>
      </div>
    </div>



    <!-- modal ajouter un sigantaitaire -->

    <div class="modal fade" id="facturePatient" tabindex="-1" role="dialog" aria-labelledby="facturePatient"
      aria-hidden="true">
      <div class="modal-dialog modal-dialog-scrollable mt-5">
        <div class="modal-content custom-modal shadow-lg border-0" style="border-radius: 12px;">
          <div class="modal-header text-white py-3" style="background-color: #011c61; border-top-left-radius: 12px; border-top-right-radius: 12px;">
            <h5 class="modal-title d-flex align-items-center mx-auto font-weight-bold">
              <i class="mdi mdi-account-plus mr-2"></i> Ajouter un signataire
            </h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample" @submit.prevent="ajouterSignataire">
              <div class="form-group mb-4">
                <label for="inputField1" class="font-weight-bold">Type de document <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-file-document-outline"></i>
                    </span>
                  </div>
                  <select class="form-control bg-white border-left-0 shadow-none" id="inputField1" v-model="signataire.type_document" @input="clearError('type_document')">
                    <option value="">Sélectionnez un type de document</option>
                    <option value="Facture Patient">Facture Patient</option>
                    <option value="Borderau de transfert">Borderau de transfert</option>
                  </select>
                </div>
                <small class="text-danger" v-if="type_documentError">{{ type_documentError }}</small>
              </div>

              <div class="form-group mb-4">
                <label for="user" class="font-weight-bold">Utilisateur <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-account-star-outline"></i>
                    </span>
                  </div>
                  <select class="form-control bg-white border-left-0 shadow-none" id="user" v-model="signataire.user_id" @change="onUserChange" @input="clearError('user_id')" ref="selectUser">
                    <option value="">Sélectionnez un utilisateur</option>
                    <option v-for="user in users" :key="user.uuid" :value="user.uuid">{{ user.name }} {{ user.prenom }}</option>
                  </select>
                </div>
                <small class="text-danger" v-if="user_idError">{{ user_idError }}</small>
              </div>

              <div class="form-group mb-4">
                <label for="inputField2" class="font-weight-bold">Titre <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-tie"></i>
                    </span>
                  </div>
                  <input type="text" class="form-control bg-white border-left-0 shadow-none" id="inputField2" placeholder="Titre" v-model="signataire.titre" readonly>
                </div>
              </div>



              <div class="modal-footer border-top-0 d-flex justify-content-between p-3 mt-4 bg-white rounded-bottom px-0 pb-0">
                <button type="button" class="btn btn-outline-secondary px-4 mr-auto" data-dismiss="modal" style="border-radius: 999px;">
                  Annuler
                </button>
                <button type="submit" class="btn user-primary-btn px-5 shadow-sm">
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal fade" id="updateSignataireModal" tabindex="-1" role="dialog" aria-hidden="true">
      <div class="modal-dialog modal-dialog-scrollable mt-5">
        <div class="modal-content custom-modal shadow-lg border-0" style="border-radius: 12px;">
          <div class="modal-header text-white py-3" style="background-color: #011c61; border-top-left-radius: 12px; border-top-right-radius: 12px;">
            <h5 class="modal-title d-flex align-items-center mx-auto font-weight-bold">
              <i class="mdi mdi-pencil-box-outline mr-2"></i> Modifier un signataire
            </h5>
            <button type="button" class="close text-white position-absolute" style="right: 15px;" data-dismiss="modal" @click="clearSignataireData" aria-label="Close">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body p-4">
            <form class="forms-sample">
              <div class="form-group mb-4">
                <label for="type_document_up" class="font-weight-bold">Type de document <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-file-document-outline"></i>
                    </span>
                  </div>
                  <select class="form-control bg-white border-left-0 shadow-none" id="type_document_up" v-model="signataire.type_document">
                    <option value="">Sélectionnez un type de document</option>
                    <option value="Facture Patient">Facture Patient</option>
                    <option value="Borderau de transfert">Borderau de transfert</option>
                  </select>
                </div>
              </div>

              <div class="form-group mb-4">
                <label for="user_up" class="font-weight-bold">Utilisateur <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-account-star-outline"></i>
                    </span>
                  </div>
                  <select class="form-control bg-white border-left-0 shadow-none" id="user_up" v-model="signataire.user_id">
                    <option value="">Sélectionnez un utilisateur</option>
                    <option v-for="user in users" :key="user.uuid" :value="user.uuid">{{ user.name }} {{ user.prenom }}</option>
                  </select>
                </div>
              </div>

              <div class="form-group mb-4">
                <label for="titre_up" class="font-weight-bold">Titre <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-tie"></i>
                    </span>
                  </div>
                  <input type="text" class="form-control bg-white border-left-0 shadow-none" id="titre_up" placeholder="Titre" v-model="signataire.titre">
                </div>
              </div>

              <div class="form-group mb-0">
                <label for="statut_up" class="font-weight-bold">Statut <span class="text-danger">*</span></label>
                <div class="input-group">
                  <div class="input-group-prepend">
                    <span class="input-group-text bg-white border-right-0">
                      <i class="mdi mdi-check-circle-outline"></i>
                    </span>
                  </div>
                  <select class="form-control bg-white border-left-0 shadow-none" id="statut_up" v-model="signataire.statut">
                    <option value="">Statut</option>
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>

              <div class="modal-footer border-top-0 d-flex justify-content-between p-3 mt-4 bg-white rounded-bottom px-0 pb-0">
                <button type="button" class="btn btn-outline-secondary px-4 mr-auto" data-dismiss="modal" @click="clearSignataireData" style="border-radius: 999px;">
                  Annuler
                </button>
                <button type="button" class="btn user-primary-btn px-5 shadow-sm" @click="updateSignataire">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal  -->
  </section>
</template>
<script >
import $ from "jquery";

// Rendre jQuery accessible globalement (contourner le getter en lecture seule)
try {
  Object.defineProperty(window, '$', { value: $, writable: true, configurable: true });
  Object.defineProperty(window, 'jQuery', { value: $, writable: true, configurable: true });
} catch (e) {
  console.warn("Impossible d'assigner jQuery global:", e);
}

import FrenchTranslation from "@/assets/datatable/French.json";
import "@/assets/datatable/jquery.dataTables.js";
import "@/assets/datatable/dataTables.bootstrap4.css";
import "bootstrap/dist/js/bootstrap.bundle.js";

import { SignataireService } from "@/_services";
import { LoginService, caisseService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "create-signataire",

  data() {
    return {
      permission: JSON.parse(localStorage.getItem("permission")) || [],
      // user:null,
      fileName: "Parcourir...",

      indexSpinner: false,
      signataires: [],
      signataire: {
        titre: "",
        type_document: "",
        indexSpinner: false,
        statut: "Actif",
        signature: "",
        tableSignataire: null,
        user_id: "",
        selectedUser: null,
      },
      type_documentError: "",
      user_idError: "",
      statutError: "",
      users: [],
      table: null,
      id: "",
      user: {},

    }
  },

  mounted() {
    // Permettre l'accès si l'utilisateur possède l'une de ces nombreuses permissions "administratives" possibles
    if (!this.hasPermission('voir_module_configuration') &&
        !this.hasPermission('voir_module_caisse') &&
        !this.hasPermission('voir_module_parametre') &&
        !this.hasPermission('voir_module_paramètre') &&
        !this.hasPermission('voir_module_configuration_paramétrage')) {

      this.$toast.error("Vous n'avez pas l'autorisation d'accéder à cette page.", {
        position: POSITION.TOP_RIGHT,
        timeout: 3000,
        bodyStyle: {
          borderRadius: "10px",
          backgroundColor: "#ff0000",
          color: "#fff",
          fontWeight: "bold",
        },
      });
      this.$router.push('/dashboard/home');
      return;
    }

    // S'assurer que jQuery est global
    window.$ = window.jQuery = $;

    console.log("DataTables prêt:", typeof window.jQuery?.fn?.DataTable === "function");

    this.loadData();
  },
  methods: {
    loadData() {
      caisseService.getCashiers()
        .then((res) => {
          this.users = res.data.data || res.data;
          console.log("Liste des caissiers chargée: ", this.users);
        })
        .catch((error) => {
          console.error("Erreur lors de la récupération des caissiers", error);
        });

      this.getAllSignataires();
    },
    hasPermission(permissionName) {
      if (!this.permission) return false;
      const permissionLower = permissionName.toLowerCase();
      return this.permission.some(p => p.toLowerCase() === permissionLower);
    },

    initializeDataTable() {

      this.$nextTick(() => {
        // Force l'attachement de DataTables à l'instance jQuery courante
        window.jQuery = window.$ = $;

        if (typeof $.fn.DataTable !== "function") {
          console.error("DataTables non trouvé (vérifie l'import de jquery.dataTables.js).");
          return;
        }

        // Détruire l'ancienne instance si elle existe
        if (this.tableSignataire) {
          this.tableSignataire.clear().destroy();
          this.tableSignataire = null;
        }

        // Utiliser window.$ pour être sûr d'utiliser l'instance globale
        this.tableSignataire = window.$(this.$refs.myTableSignataire).DataTable({
          dom:
            '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
            '<"row"<"col-md-12"tr>>' +
            '<"row"<"col-md-6"i><"col-md-6"p>>',
          pageLength: 10,
          language: FrenchTranslation,
          ordering: true,
          searching: true,
          paging: true,
          info: true,
        });
      });
    },

    refreshSignataires() {
      this.getAllSignataires(true);
    },
    clearSignataireData() {
      this.signataire = {
        type_document: "",
        statut: "Actif",
      };
    },
    preparingForSignataireUpdate(id) {
      SignataireService.getSignataire(id).then((res) => {
          this.signataire = res.data.data;
          this.signataire.id = id;
          
          // Affectation correcte de l'UUID de l'utilisateur pour la liste déroulante
          let matchedUser = this.users.find(u => u.id === res.data.data.user_id);
          if (matchedUser) {
            this.signataire.user_id = matchedUser.uuid;
          } else {
            // Fallback (si la donnée est manquante ou déjà au bon format)
            this.signataire.user_id = res.data.data.uuid || res.data.data.user_id;
          }
          
          console.log("Données pour modification:", this.signataire);
         });
    },
    clearSignataireError() {
      this.formErrors = {
        signataire: {
          type_document: {
            haveError: false,
            message: "",
          },
        },
      };
    },
    clearData() {
      this.clearSignataireData();
      this.clearSignataireError();
    },

    getAllSignataires(forceRefresh = false) {
      this.indexSpinner = true;
      const params = forceRefresh ? { refresh: true } : {};

      SignataireService.getAllSignataires(params).then((res) => {
        this.signataires = res.data.data;
        this.indexSpinner = false;

        if (this.tableSignataire) {
          this.tableSignataire.destroy();
        }

        this.$nextTick(() => {
          this.initializeDataTable();
        });

      });
    },


    ajouterSignataire() {
      if (this.validateForm()) {
        const formData = new FormData();
        formData.append('titre', this.signataire.titre);
        formData.append('type_document', this.signataire.type_document);
        formData.append('statut', this.signataire.statut);
        formData.append('user_id', this.signataire.user_id);

        SignataireService.addSignataire(formData)
          .then(response => {
            this.getAllSignataires(true);
            this.$toast.success("Signataire ajouté avec succès !", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "10px",
                backgroundColor: "#f0f0f0",
                color: "#333",
                fontWeight: "bold",
              },
            });

            console.log("Réponse de l'ajout du signataire :", response.data);

            $("#facturePatient").modal("hide");
            // Reste du code...
          })
          .catch(error => {

            if (error.response && error.response.status == 400) {
              // Si une erreur avec un message existe dans la réponse, afficher un toast d'erreur

              const errorMessage = error.response.data.error;
              console.log("Erreur détectée:", errorMessage);

              this.$toast.error("Un signataire avec les mêmes informations existe déjà", {
                position: "top-right",
                timeout: 3000,
                style: {
                  background: "#ff0000",
                  color: "#fff",
                  fontWeight: "bold",
                },
              });
            } else {
              console.error("Une erreur inattendue s'est produite", error);
            }

            console.error("Erreur lors de l'ajout du signataire :", error);
          });

        // Si un utilisateur est sélectionné, récupérer son rôle ou titre
        if (this.signataire.user_id !== "null") {
          this.getRoleUser(this.signataire.user_id);
        }

      }
    },

    // Nouvelle méthode pour récupérer le rôle ou le titre de l'utilisateur
    getRoleUser(userId) {
      SignataireService.getRoleUser(userId)
        .then((response) => {
          console.log("Fait de meme");
          console.log(response);
          this.signataire.titre = response.data.user_roles;
        })
        .catch((error) => {
          console.error("Erreur lors de la récupération du rôle ou du titre de l'utilisateur :", error);
        });
    },

    onUserChange() {
      if (this.signataire.user_id !== "null") {
        this.getRoleUser(this.signataire.user_id);
      }
    },
    validateForm() {
      // Perform validation for each field
      let isValid = true;
      if (!this.signataire.type_document) {
        this.type_documentError = "Le type de document est obligatoire.";
        isValid = false;
      } else {
        this.type_documentError = "";
      }

      if (!this.signataire.user_id) {
        this.user_idError = "L'utilisateur est obligatoire.";
        isValid = false;
      } else {
        this.user_idError = "";
      }

      if (!this.signataire.statut) {
        this.statutError = "Le statut est obligatoire.";
        isValid = false;
      } else {
        this.statutError = "";
      }

      return isValid;
    },


    clearError(field) {
      // For example, assuming your error variables are prefixed with the field name
      this[field + 'Error'] = '';
    },
    updateSignataire() {
      this.clearSignataireError();

      SignataireService
        .updateSignataire(this.signataire)
        .then((response) => {
          //Reset form field and errors and refresh categories tab
          this.clearData();
          this.refreshSignataires();

          // Close the "Update Category" modal
          $('#updateSignataireModal').modal('hide');

          this.$toast.success("Modification effectuée avec succès !", {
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
        .catch((error) => {
          // Traitement en cas d'erreur
          try {
            this.signataire.type_document= error.response.data.errors.type_document[0];
            this.signataire.type_document = true;
          }
          catch (error) {
          }
        });
    },



    updateFile(event) {
      this.signataire.signature = event.target.files[0];

      this.fileName = event.target.files[0].name;
      console.log(event.target.files[0]);
    },


  },

};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import '../../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */


.radio-label {
  color: white !important;
  /* Change la couleur du texte en blanc */
}

.custom-radio {
  display: flex !important;
  flex-direction: row !important;
  justify-content: space-between !important;
}

.custom-file-input~.custom-file-label::after {
  content: "Telecharger";
}

.custom-file-label-purple {
  color: #000000;
  /* Couleur violette */
  background: linear-gradient(to bottom, #606264, #606264);
  /* background: linear-gradient(to bottom, #6ca597, #7ba89d); */


}

.custom-file-label::after {
  content: 'Télécharger';
  /* display: block; */
  background: linear-gradient(to bottom, #606264, #606264);
  /* Dégradé de bleu */
  /* color: #000000; */
  color: white !important;
  /* Couleur du texte du libellé */
  cursor: pointer;
  /* margin-left: 8px; */
}

table th {
  font-size: 16px !important;

}

tbody td {
  padding: 2.5px !important;
  /* Ajustez cette valeur selon vos besoins pour réduire la hauteur des cellules */
  color: black !important;
  font-size: 15px !important;
  vertical-align: middle !important;
  /* Centre le contenu verticalement dans les cellules */
}

.badge-rounded {
  border-radius: 50% !important;
  padding: 8px 15px !important;
  /* Ajustez la taille de padding selon vos besoins */
}


.nav-link.active.custom-tab {
  background-color: #011c61 !important;
  /* Couleur de fond sombre */
  color: #fff !important;
  /* Couleur du texte en surbrillance */
}

/* Style pour les onglets inactifs */
.nav-link.custom-tab {
  background-color: #e7ecef !important;
  /* Couleur de fond blanche par défaut */
  color: #000 !important;
  /* Couleur du texte par défaut */
}


.custom-tabset .nav-tabs .nav-link.active,
.custom-tabset .nav-tabs .nav-item.show .nav-link {
  color: #ffffff !important;
  /* Couleur du texte pour l'onglet actif */
  font-weight: bold !important;
  background-color: #011c61 !important;
  /* Couleur de fond pour l'onglet actif */
  /* border-color: #89c7fd #2b61ea #5f9ac1 !important; */
  /* Couleur de la bordure pour l'onglet actif */
}

.custom-tabset .nav-tabs .nav-link {
  color: #000000 !important;
  /* Couleur du texte pour les onglets non actifs */
  font-weight: bold !important;
  background-color: #e7ecef !important;
  /* Couleur de fond pour les onglets non actifs */
}

.text-red {
  color: red !important;
}

.error-message {
  color: red;
  font-size: 12px;
  margin-top: 5px;
}

.modal--fullscreen {
  max-width: 90vw;
}

select {
  cursor: pointer;
  height: 43px !important;
}

input[type="radio"].demo6 {
  display: none;
}

input[type="radio"].demo6+label {
  position: relative;
  padding-left: 1.3rem;
}

input[type="radio"].demo6+label::before,
input[type="radio"].demo6+label::after {
  display: block;
  position: absolute;
  box-sizing: border-box;
  content: "";
  border-radius: 1rem;
}

input[type="radio"].demo6+label::before {
  bottom: 0;
  left: 0;
  border: 1px solid #ccc;
  background-color: #eee;
  width: 1rem;
  height: 1rem;
}

input[type="radio"].demo6+label::after {
  bottom: 3px;
  left: 3px;
  width: calc(1rem - 6px);
  height: calc(1rem - 6px);
}

input[type="radio"].demo6:checked+label::after {
  background-color: #45c28e;
}

input[type="checkbox"].demo2 {
  display: none;
}

input[type="checkbox"].demo2+label::before {
  content: "";
  border: 1px solid #45c28e;
  padding: 0 0.6rem;
  margin-right: 0.3rem;
}

input[type="checkbox"].demo2:checked+label::before {
  background-color: #45c28e;
}

fieldset.scheduler-border {
  border: 1px groove #ddd !important;
  padding: 0 1.4em 1.4em 1.4em !important;
  margin: 0 0 1.5em 0 !important;
  -webkit-box-shadow: 0px 0px 0px 0px #000;
  box-shadow: 0px 0px 0px 0px #000;
}

legend.scheduler-border {
  font-size: 1.2em !important;
  font-weight: bold !important;
  text-align: left !important;
  width: auto;
  padding: 0 10px;
  border-bottom: none;
}

th,
td {
  text-align: center;
}

th {
  background-color: #d6dbd6;
  border: 1px solid #dee2e6;
}

.container-fluid {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 14px;
}

h2,
h4 {
  font-weight: bold;
  margin: 0;
}

.mb-4 {
  margin-bottom: 2rem;
}

img {
  max-width: 100%;
}

table {
  margin-bottom: 1rem;
  width: 100%;
  max-width: 100%;
  border-collapse: collapse;
}

input,
select {
  font-weight: bold !important;
  color: rgb(78, 77, 77) !important;
}

select option {
  font-weight: bold !important;
  color: rgb(78, 77, 77) !important;
}

table td,
table th {
  padding: 0.75rem;
  vertical-align: top;
  border-top: 1px solid #dee2e6;
}

table th {
  font-weight: bold;
}

table th,
td {
  text-align: left;
}

table tbody+tbody {
  border-top: 2px solid #ffffff;
}

.table-bordered {
  border: 1px solid #dee2e6;
}

.table-bordered th,
.table-bordered td {
  border: 1px solid #dee2e6;
}

.table-responsive {
  display: block;
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  -ms-overflow-style: -ms-autohiding-scrollbar;
}

.text-right {
  text-align: right;
}

.mt-5 {
  margin-top: 60px !important; 
}

.text-danger {
  color: #dc3545;
}

.custom-modal {
  border: none;
  border-radius: 20px !important;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(0,0,0,0.2);
}

.bg-main {
  background-color: #011c61 !important;
}

.custom-modal-header {
  background-color: #011c61;
  border-bottom: none;
  padding: 1.25rem;
}

.input-group-text {
  border-color: #afafaf !important;
  color: #011c61;
}

.form-control:focus {
  border-color: #011c61;
  box-shadow: none;
}

.btn-main-action:hover {
  background-color: #022a8a !important;
  box-shadow: 0 5px 15px rgba(1, 28, 97, 0.3) !important;
}
.card {
  border-radius: 12px;
  border: 1px solid #eef2ff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.user-primary-btn {
  background-color: #011c61;
  border-color: #011c61;
  border-radius: 999px;
  font-weight: 600;
  padding: 0.5rem 1.5rem;
  color: #fff;
  box-shadow: 0 4px 10px rgba(1, 28, 97, 0.2);
  transition: all 0.2s ease;
}

.user-primary-btn:hover {
  background-color: #022a8a;
  border-color: #022a8a;
  transform: translateY(-1px);
  color: #fff;
}
</style>
