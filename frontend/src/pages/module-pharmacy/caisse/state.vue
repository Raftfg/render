<template>
  <section class="">
    <div class="row">
      <div class="col-lg-12 grid-margin tables">
        <div class="card">
          <div class="card-body">

            <h4 class=" text-white rounded p-3 text-center mb-3"
              style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)">
              <span v-if="this.cashRegisterCashierCurrent.designation">{{ this.cashRegisterCashierCurrent.designation
              }}</span>
              <span v-else>Etat de caisse</span>
            </h4>

            <div v-if="indexSpinner" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
              role="status">
              <span class="sr-only">Loading...</span>
            </div>


            <div class="table-responsive mt-n3" :key="tableKey" v-if="caisses.length > 0">
              <!-- <table id="myTable" ref="myTable" class="table table-bordered" width="100%" cellspacing="0"> -->
              <table class="table table-bordered" width="100%" cellspacing="0">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th style="width: 5%; text-align:center">#</th>
                    <th style="width: 25%">Caisse</th>
                    <th style="width: 30%">Description</th>
                    <!-- <th style="width: 10%">Fonds de Caisse</th> -->
                    <th style="width: 10%; text-align:right">Total encaissé</th>
                    <th style="width: 10%; text-align:right">Total partiel </th>
                    <th style="width: 10%; text-align:right">Total crédits</th>
                    <th style="width: 5%; text-align:right">Statut</th>
                    <th style="width: 5%" class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(caisse, index) in caisses" :key="index">
                    <td  class="text-center">{{ index + 1 }}</td>
                    <td>{{ caisse.designation }}</td>
                    <td>{{ caisse.description }}</td>
                    <!-- <td>{{ caisse.fonds }}</td> -->
                    <td class="text-right"> {{ formatNumberDecimal(caisse.solde) }} </td>
                    <td class="text-right"> {{ formatNumberDecimal(caisse.total_partial) }} </td>
                    <td class="text-right">{{ formatNumberDecimal(caisse.credits) }}</td>
                    <td>
                      <label style="font-size: 11px !important; border-radius: 20px !important"
                        class="badge font-weight-bold text-white text-center" :class="Number(caisse.statut) === 1
                          ? 'badge-gradient-danger'
                          : 'badge-gradient-primary'
                          ">
                        {{ Number(caisse.statut) === 1 ? "Fermée" : "Ouverte" }}
                      </label>
                    </td>

                    <td class="text-center" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light medkey-action-toggle no-caret"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                          data-boundary="viewport"
                        >
                          <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                        </button>
                        <div
                          class="dropdown-menu dropdown-menu-right action-button-div"
                          aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%); z-index: 9999 !important;"
                        >
                          <button v-if="Number(caisse.statut) === 1" class="dropdown-item text-success font-weight-bold"
                            @click="openCashier(caisse)">
                            <i class="mdi mdi-open-in-new"></i> Ouverture
                          </button>
                          <!-- 
                          <button class="dropdown-item font-weight-bold" @click="affectCashier(caisse)">
                            <i class="mdi mdi-account-check"></i> Attribuer utilisateur
                          </button> -->

                          <button v-if="Number(caisse.statut) === 0" class="dropdown-item text-danger font-weight-bold"
                            @click="closeCashier(caisse)">
                            <i class="mdi mdi-close-circle"></i> Fermeture
                          </button>
                          <!-- 
                          <button class="dropdown-item font-weight-bold" @click="allocateFunds(caisse)">
                            <i class="mdi mdi-database-plus"></i> Attribuer fonds
                          </button> -->

                          <button v-if="Number(caisse.statut) === 1" class="dropdown-item text-info font-weight-bold"
                            @click="transfertCashier(caisse)">
                            <i class="mdi mdi-transfer"></i> Transfert de caisse
                          </button>

                          <hr class="m-1" />
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="openCashier" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
      aria-hidden="true">
      <div class="modal-dialog" role="document">
        <h4 class="card-title text-white p-3 text-center col-12"
          style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)">
          Ouverture de caisse
        </h4>

        <div class="modal-content" style="margin-top: -17px !important">
          <div class="modal-body">
            <p class="font-weight-bold">Confirmer l'ouverture de cette caisse.</p>
            <hr class="m-2" style="border: 1px solid rgb(207, 207, 207)" />
            <p class="font-weight-bold" style="text-transform: uppercase">
              {{ caisseName }}
            </p>
            <p class="font-weight-bold">Ouverture : {{ currentDate }}</p>
            <p class="font-weight-bold">Utilisateur : {{ user.name }} {{ user.prenom }}.</p>
          </div>

          <div class="modal-footer">
            <div class="d-flex justify-content-between col-12 flex-row">
              <button class="btn btn-danger btn-medpay-gray" data-dismiss="modal">
                Annuler
              </button>

              <button @click="confirmOpenCashier" class="btn btn-success btn-medpay-green">
                Confirmer
              </button>
              <!-- <button @click="cancel"  class="btn btn-secondary btn-medpay-gray ">Annuler</button> -->
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="closeCashier" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
      aria-hidden="true">
      <div class="modal-dialog" role="document">
        <h4 class="card-title text-white p-3 mt-4 text-center col-12" style="
            background-color: #011c61;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-top: -17px !important;
          ">
          Fermeture de caisse
        </h4>

        <div class="modal-content" style="margin-top: -17px !important">
          <div class="modal-body">
            <p class="font-weight-bold">Confirmer la fermeture de cette caisse.</p>
            <hr class="m-2" style="border: 1px solid rgb(207, 207, 207)" />
            <p class="font-weight-bold" style="text-transform: uppercase">
              {{ caisseName }}
            </p>
            <p class="font-weight-bold">Ouverture : {{ currentDate }}</p>
            <p class="font-weight-bold">Utilisateur : {{ user.name }} {{ user.prenom }}.</p>
          </div>
          <div class="modal-footer">
            <div class="d-flex justify-content-between col-12 flex-row">
              <button class="btn btn-danger btn-medpay-gray" data-dismiss="modal">
                Annuler
              </button>

              <button @click="confirmCloseCashier" class="btn btn-success btn-medpay-green">
                Confirmer
              </button>
              <!-- <button @click="cancel"  class="btn btn-secondary btn-medpay-gray ">Annuler</button> -->
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="affectCashier" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
      aria-hidden="true">
      <div class="modal-dialog custom-modal" role="document">
        <h4 class="card-title text-white p-3 mt-4 text-center col-12" style="
            background-color: #011c61;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-top: -17px !important;
          ">
          Attribuer un caissier(e).
        </h4>
        <div class="modal-content" style="margin-top: -17px !important">
          <div class="modal-body">
            <div class="col-md-12 col-lg-12">
              <form class="forms-sample row" @submit.prevent="addCashCashier">
                <div class="col-md-9 col-9">
                  <div class="form-group controls">
                    <label for="exampleFormControlSelect1">Caissiers <span style="color: red">*</span></label>
                    <select v-model="selectedCashier" class="form-control mb-3" id="exampleFormControlSelect1">
                      <option value="">Sélectionner</option>
                      <option v-for="cashier in cashiers" :key="cashier.id" :value="cashier.id">
                        {{ cashier.name }} {{ cashier.prenom }}
                      </option>
                    </select>
                    <div v-if="errors.selectedCashier" class="text-danger">
                      {{ errors.selectedCashier[0] }}
                    </div>
                  </div>
                </div>
                <div class="col-lg-3 col-md-3 col-sm-12">
                  <div class="form-group mt-4" style="margin-left: -20px !important">
                    <button type="submit" class="btn btn-success btn-medpay-green btn-bloc"
                      style="width: 170px !important">
                      Enregistrer
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div class="table-responsive col-md-12 col-lg-12">
              <table id="myTable2" ref="myTable2" class=" table table-bordered zebra-table" width="100%" cellspacing="0">
                <!-- <table id="myTable2" class="table table-bordered zebra-table"> -->
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th style="width: 5%">#</th>
                    <th style="width: 25%">Date</th>
                    <th style="width: 45%">Caissier(e) Affecté(e)</th>

                    <!-- <th style="width: 20%">Statut</th> -->
                    <th style="width: 5%" class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="caissier in cashiersCashRegister" :key="caissier.id">
                    <td>{{ caissier.id }}</td>
                    <td>{{ formatDate(caissier.created_at) }}</td>
                    <td>
                      {{ getUserInfoById(caissier.cashier_id).name }}
                      {{ getUserInfoById(caissier.cashier_id).prenom }}
                    </td>

                    <!-- <td>
                      <label style="font-size: 11px !important; border-radius: 20px !important"
                        class="badge font-weight-bold text-white text-center" :class="caissier.statut == '1'
                          ? 'badge-gradient-danger'
                          : 'badge-gradient-success'
                          ">
                        {{ caissier.statut == "1" ? "Inactif" : "Actif" }}
                      </label>
                    </td> -->

                    <td class="text-center" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          class="btn btn-outline-light medkey-action-toggle no-caret"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                          data-boundary="viewport"
                        >
                          <i class="mdi mdi-dots-vertical" aria-hidden="true"></i>
                        </button>
                        <div
                          class="dropdown-menu dropdown-menu-right action-button-div"
                          aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%); z-index: 9999 !important;"
                        >
                          <button class="dropdown-item font-weight-bold" @click="openCashier(caissier)">
                            <i class="mdi mdi-eye menu-icon"></i> Détail Uitlisateur
                          </button>

                          <button class="dropdown-item font-weight-bold" @click="closeCashier">
                            <i class="mdi mdi-account-multiple-plus"></i> Patients
                            facturés
                          </button>

                          <!-- <button class="dropdown-item font-weight-bold">
                            <i class="mdi mdi-database-plus"></i> Statut (<span class="text-danger">Inactif</span>)
                          </button> -->

                          <hr class="m-1" />
                          <button class="dropdown-item text-danger font-weight-bold">
                            <i class="mdi mdi-delete menu-icon"></i> Supprimer
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <div class="d-flex justify-content-between col-md-12 col-lg-12 flex-row mt-n3">
              <button class="btn btn-danger btn-medpay-gray" data-dismiss="modal" style="width: 170px !important">
                Fermer
              </button>

              <!-- <button type="submit" class="btn btn-success btn-medpay-green">
                Affecter
              </button> -->
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="allocateFunds" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
      aria-hidden="true">
      <div class="modal-dialog" role="document">
        <h4 class="card-title text-white p-3 mt-4 text-center col-12" style="
            background-color: #011c61;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-top: -17px !important;
          ">
          Attribuer un fonds de caisse.
        </h4>
        <div class="modal-content" style="margin-top: -17px !important">
          <div class="modal-body">
            <form class="forms-sample row" @submit.prevent="addFundCashRegister">
              <div class="col-md-12 ">
                <!-- 
                <div class="form-group controls">
                  <label for="exampleFormControlSelect1">Caisses
                  </label>
                  <select class="form-control mb-3" id="exampleFormControlSelect1">
                    <option value="">Selectionner</option>
                    <option value="1">Caisse Prestation </option>
                    <option value="2">Caisse Pharmacie </option>
                  </select>
                </div> -->

                <div class="form-group">
                  <label for="inputField1" style="color: black !important">Montant</label>
                  <input v-model="funds" type="text" class="form-control" id="inputField1"
                    placeholder="Fonds de caisse" />
                  <div v-if="errors.funds" class="text-danger">
                    {{ errors.funds[0] }}
                  </div>
                </div>

                <div class=" modal-footer form-group mt-2 d-flex justify-content-between col-12 flex-row">
                  <button class="btn btn-danger btn-medpay-gray" data-dismiss="modal">
                    Annuler
                  </button>

                  <button type="submit" class="btn btn-success btn-medpay-green">
                    Enregistrer
                  </button>
                </div>
              </div>
              <!-- 
              <div class="mx-auto">
                <b-button class="btn btn-success btn-medpay-green " size="sm" @click="ajouterSignataire" v-b-tooltip.hover
                  title="Ajouter" variant="success">
                  Affecter
                </b-button>
              </div> -->
              <!-- <div class=" mx-auto d-flex justify-content-between col-12 flex-row">
                <button class="btn btn-danger btn-medpay-gray" data-dismiss="modal">
                  Annuler
                </button>

                <button type="submit" class="btn btn-success btn-medpay-green">
                  Ajouter
                </button>
              </div> -->
            </form>
          </div>
          <!-- <div class="modal-footer">

          </div> -->
        </div>
      </div>
    </div>

    <div class="modal fade" id="transfertCashier" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
      aria-hidden="true">
      <div class="modal-dialog" role="document">
        <h4 class="card-title text-white p-3 mt-4 text-center col-12" style="
            background-color: #011c61;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            margin-top: -17px !important;
          ">
          Effectuer un transfert de caisse.
        </h4>
        <div class="modal-content" style="margin-top: -17px !important">
          <div class="modal-body">
            <form class="forms-sample row" @submit.prevent="addCashRegisterTransfert">
              <div class="col-md-12">
                <div class="form-group">
                  <label for="inputField1" style="color: black !important">Caisse :</label>
                  <input type="text" class="form-control" :value="caisseName" id="inputField1" disabled
                    placeholder="Caisse Prestation" />
                </div>

                <div class="form-group mt-4">
                  <label for="inputField1" style="color: black !important">Total cash :</label>
                  <input type="text" :value="totalCash" class="form-control" id="inputField1" disabled
                    placeholder="Total cash à transférer" />
                </div>

                <div class="form-group mt-4">
                  <label for="inputField1" style="color: black !important">Total crédits :</label>
                  <input type="text" :value="totalCredits" class="form-control" id="inputField1" disabled
                    placeholder="Total crédits à transférer" />
                </div>

                <!-- <div class="form-group">
                  <label for="inputField1" style="color: black !important">Total :</label>
                  <input type="text" class="form-control" id="inputField1" disabled placeholder="Total " />
                </div> -->

                <div class="form-group controls mt-4 ">
                  <label for="exampleFormControlSelect1">Approbateur <span style="color: red">*</span></label>
                  <select v-model="selectedCashiersMain" class="form-control mb-3">
                    <option value="">Sélectionner</option>
                    <option v-for="cashier in cashiersMain" :key="cashier.id" :value="cashier.id">
                      {{ cashier.name }} {{ cashier.prenom }}
                    </option>
                  </select>
                  <!-- <p>{{ cashiersMain[0].name }}</p> -->
                  <!-- <div v-if="errors.selectedCashier" class="text-danger">
                      {{ errors.selectedCashier[0] }}
                    </div> -->
                </div>

                <div class="modal-footer">
                  <div class=" modal-footer form-group   d-flex justify-content-between col-12 flex-row">
                    <button class="btn btn-danger btn-medpay-gray" data-dismiss="modal">
                      Annuler
                    </button>

                    <button type="submit" class="btn btn-success btn-medpay-green">
                      Transferer
                    </button>
                  </div>

                </div>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>

  </section>
</template>

<script>
import $ from "jquery";

import * as JSZip from "../../../../node_modules/jszip";
window.JSZip = JSZip;
import pdfMake from "pdfmake/build/pdfmake";
import vfsFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = vfsFonts.pdfMake.vfs;
import FrenchTranslation from "@/assets/datatable/French.json";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js"; // tres important pour le modal
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js"; // tres important pour le modal
import { factureService } from "@/_services/facture_services.js";


import { caisseService } from "@/_services";
import { terminalService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";
// import { paysService } from "@/_services";

export default {
  name: "caisseCreate",
  data() {
    return {

      cashiers: [],
      cashiersCashRegister: [],
      selectedCashier: "",
      uuidCashRegister: "",
      designationCaisse: "",
      descriptionCaisse: "",
      user: JSON.parse(localStorage.getItem("user")),
      totalCash: "",
      cashRegisterCashierCurrent: {},
      totalCredits: "",
      tableKey: 0,
      caisseToOpen: null, // Pour stocker les informations de la caisse à ouvrir
      caisseName: "", // Initialisation avec la valeur par défaut
      caisseID: "", // Initialisation avec la valeur par défaut
      currentDate: "", // Initialisation avec la valeur par défaut
      dynamicUserName: "KOCOU Paul", // Initialisation avec la valeur par défaut

      errors: {},

      caisses: [],
      cashiersMain: [],
      deleteIndex: null,
      deleteName: "",
      selectedCashiersMain: "",
      funds: "",

      lastname: "",
      firstname: "",
      age: "",
      datebirth: "",
      user: JSON.parse(localStorage.getItem("user")),
      address: "",
      terminals: [],
      deleteIndex: null,

      indexSpinner: false,
      deleteName: "",
      table: null,
      table2: null,
      nom: "",
      Description: "",
      id: "",
      sold: "",
      phone: "",
      email: "",
      whatsapp: "",
      profession: "",
      gender: "",
      emergencycontac: "",
      autre: "",
      ipp: "",
      // id: "",
      uuid: "",
      // nom, prenom, age, adresse, telephone, email, whatsapp, profession, sexe, urgencecontact, autre,
    };
  },
  mounted() {
    console.log("this.user");
    console.log(this.user);
    this.initDataTables();
    this.getCashRegisterCashierCurrent();
    caisseService
      .getApprover()
      .then((response) => {
        this.cashiersMain = response.data.data;
        console.log("user affichée");
        console.log(response.data.data);
      })
      .catch((error) => {
        console.log(error);
        console.log(error.response);
      });

    this.loadMyTable();

    caisseService
      .getCashiers()
      .then((response) => {
        this.cashiers = response.data.data;
        console.log(response.data.data);
      })
      .catch((error) => {
        console.log(error);
        console.log(error.response);
      });


  },

  methods: {
    initDataTables() {
      // #region agent log
      fetch('http://127.0.0.1:7860/ingest/382391b1-34f1-4811-86db-a2283c90bd0c',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'4d1776'},body:JSON.stringify({sessionId:'4d1776',runId:'pre-fix',hypothesisId:'E',location:'module-pharmacy/caisse/state.vue:~585',message:'Before DataTables requires',data:{hasJQ:!!$,hasFn:!!($.fn),hasDataTable:!!($.fn&&$.fn.DataTable),hasdataTable:!!($.fn&&$.fn.dataTable)},timestamp:Date.now()})}).catch(()=>{});
      // #endregion

      try {
        // Utiliser les assets locaux (les paquets datatables.net-* ne sont pas présents)
        require("@/assets/datatable/jquery.dataTables.js");
        require("@/assets/datatable/dataTables.bootstrap4.js");

        // #region agent log
        fetch('http://127.0.0.1:7860/ingest/382391b1-34f1-4811-86db-a2283c90bd0c',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'4d1776'},body:JSON.stringify({sessionId:'4d1776',runId:'pre-fix',hypothesisId:'E',location:'module-pharmacy/caisse/state.vue:~595',message:'After DataTables core requires',data:{hasDataTable:!!($.fn&&$.fn.DataTable),hasdataTable:!!($.fn&&$.fn.dataTable)},timestamp:Date.now()})}).catch(()=>{});
        // #endregion

        // Buttons non nécessaires ici (config buttons vide dans la plupart des tables de cette page)
      } catch (e) {
        // #region agent log
        fetch('http://127.0.0.1:7860/ingest/382391b1-34f1-4811-86db-a2283c90bd0c',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'4d1776'},body:JSON.stringify({sessionId:'4d1776',runId:'pre-fix',hypothesisId:'E',location:'module-pharmacy/caisse/state.vue:~610',message:'DataTables require failed',data:{name:e&&e.name,message:String(e&&e.message||e)},timestamp:Date.now()})}).catch(()=>{});
        // #endregion
        throw e;
      }
    },

    getSoldeForCaisse(caisseID) {
      return caisseService.getSolde(caisseID)
        .then((response) => {
          return response.data.data;
        })
        .catch((error) => {
          console.log(error);
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
          }
          return 0;
        });
    },

    affectCashier(caisse) {
      // this.caisseToOpen = caisse;
      this.caisseID = caisse.id;

      caisseService
        .getCashiersCashRegister(this.caisseID)
        .then((response) => {
          console.log(response.data.data);
          this.cashiersCashRegister = response.data.data;
          console.log("Résultat des caissiers de la  :", this.cashiersCashRegister);

          if (this.table2) {
            this.table2.destroy();
          }
          this.$nextTick(() => {
            this.initializeDataTable2();
          });
        })
        .catch((error) => {
          console.log(error);
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
          }
        });
      // this.getCashiersCashRegister(this.caisseID);

      $("#affectCashier").modal("show");
      // this.initializeDataTable2();
    },

    initializeDataTable2() {
      this.$nextTick(() => {
        const table = $(this.$refs.myTable2).DataTable({
          // Configuration de la table DataTable
          dom:
            '<"row mb-3"<"col-md-12"B>>' +
            '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
            '<"row"<"col-md-12"tr>>' +
            '<"row"<"col-md-6"i><"col-md-6"p>>',

          pageLength: 10, // Définir le nombre de résultats par page
          language: FrenchTranslation, // Configuration de la langue
          buttons: [
            // Configuration des boutons (si nécessaire)
          ],
        });

        // Stockez la nouvelle instance de la table dans la variable "this.table" pour une utilisation ultérieure
        this.table2 = table;

        if (table) {
          $(table).DataTable().clear().destroy(); // Détruire DataTables s'il est déjà initialisé
          $(table).DataTable(); // Réinitialiser DataTables
        }
      });
    },

    formatNumberDecimal(number) {

      if (!isNaN(number) && number !== null && number !== undefined) {
        const numericValue = parseFloat(number);
        const formattedNumber = numericValue.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

        return formattedNumber.replace(',', '.');
      } else {
        return '';  // ou tout autre valeur par défaut que vous préférez
      }

    },

    addFundCashRegister() {

      caisseService
        .addFund(this.uuidCashRegister, this.funds)
        .then((response) => {
          console.log("Fonds attribué");
          console.log(response.data.data);

          this.showToast("Fonds de caisse ajouté avec succès !", "success");
          $("#allocateFunds").modal("hide");

          if (this.table) {
            this.table.destroy();
          }
          this.loadMyTable();
        })

        .catch((error) => {
          console.log(error);
          if (this.funds == "") {

            this.$toast.error(
              "Veuillez saisir un fonds de caisse!",
              {
                position: "top-right",
                timeout: 3000,
                style: {
                  background: "#ff0000", // Couleur de fond rouge pour l'erreur
                  color: "#fff", // Couleur du texte
                  fontWeight: "bold",
                },
              }
            );
          }
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
            this.showToast(error.response.data.message, "error");
          }

        });
    },


    addCashCashier() {
      const requestBody = {
        user_id: 1, // ID de l'utilisateur (valeur par défaut, à ajuster si nécessaire)
        cashier_id: this.selectedCashier, // ID du caissier (valeur par défaut, à ajuster si nécessaire)
        cash_registers_id: this.caisseID, // ID de la caisse
        statut: 1, // Statut (0 pour activé, 1 pour desactivé)
      };

      caisseService
        .affectCashier(requestBody)
        .then((response) => {
          console.log("ajout du caissier effectué avec succes");
          console.log(response.data.data);

          console.log(this.cashiersCashRegister);

          this.showToast("caissier(e) affecté(e) avec succès !", "success");
          // $("#affectCashier").modal("hide");
          if (this.table2) {
            this.table2.destroy();
          }

          this.cashiersCashRegister.push(response.data.data);
          this.$nextTick(() => {
            this.initializeDataTable2();
          });

        })
        .catch((error) => {
          console.log(error);
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
            this.showToast(error.response.data.message, "error");
          }
        });
    },

    getCashRegisterCashierCurrent() {
      // Si this.searchTerm est vide, obtenez les derniers mouvements par défaut.
      // Sinon, effectuez une recherche en utilisant this.searchTerm.
      const user_id = this.user.id;
      factureService
        .getCashRegisterCashierCurrent(user_id)
        .then((res) => {
          this.cashRegisterCashierCurrent = res.data.data;

          console.log("this.cashRegisterCashierCurrent");
          console.log(this.cashRegisterCashierCurrent);
        })
        .catch((error) => {
          console.error(error);
        });
    },


    getCashiersCashRegister() {
      caisseService
        .getCashiersCashRegister(this.caisseID)
        .then((response) => {
          console.log(response.data.data);
          this.cashiersCashRegister = response.data.data;
          console.log("Résultat des caissiers de la  :", this.cashiersCashRegister);
        })
        .catch((error) => {
          console.log(error);
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
          }
        });
    },
    getUserInfoById(id) {
      const cashier = this.cashiers.find((cashier) => cashier.id === id);

      if (cashier) {
        return {
          name: cashier.name,
          prenom: cashier.prenom,
        };
      } else {
        // Si l'id n'est pas trouvé, retournez des valeurs par défaut ou null, selon votre préférence.
        return {
          name: "Utilisateur introuvable",
          prenom: "",
        };
      }
    },



    loadMyTable() {
      this.indexSpinner = true;
      caisseService
        .getAllCaisse()
        .then((res) => {
          this.indexSpinner = false;
          
          // On récupère toutes les caisses. Si on veut filtrer, on le fait de manière optionnelle
          if (this.cashRegisterCashierCurrent && this.cashRegisterCashierCurrent.id) {
              const cashRegisterId = this.cashRegisterCashierCurrent.id;
              // On affiche la caisse courante en priorité, mais on garde les autres si nécessaire
              this.caisses = res.data.data; 
          } else {
              this.caisses = res.data.data;
          }

          this.$nextTick(() => {
            this.initializeDataTable();
          });
        })
        .catch((error) => {
          console.log(error);
          console.log(error.response);
        });
    },


    initializeDataTable() {
      this.$nextTick(() => {
        const tableElement = $(this.$refs.myTable);
        
        // Vérifier si DataTables est bien chargé
        if (typeof tableElement.DataTable !== 'function') {
          console.warn("DataTable plugin not yet loaded, retrying...");
          setTimeout(() => this.initializeDataTable(), 200);
          return;
        }

        // Si une instance existe déjà, on la détruit proprement
        if ($.fn.DataTable.isDataTable(tableElement)) {
          tableElement.DataTable().destroy();
        }

        const table = tableElement.DataTable({
          dom:
            '<"row mb-3"<"col-md-12"B>>' +
            '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
            '<"row"<"col-md-12"tr>>' +
            '<"row"<"col-md-6"i><"col-md-6"p>>',
          pageLength: 10,
          language: FrenchTranslation,
          buttons: [],
        });

        this.table = table;
      });
    },

    // getCurrentFormattedDate() {
    //   const now = new Date();
    //   const formattedDate = `${now.getDate()}/${now.getMonth() + 1
    //     }/${now.getFullYear()} à ${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
    //   return formattedDate;
    // },

    getCurrentFormattedDate() {
      const now = new Date();
      const day = now.getDate().toString().padStart(2, "0"); // Jour avec 2 chiffres
      const month = (now.getMonth() + 1).toString().padStart(2, "0"); // Mois avec 2 chiffres
      const year = now.getFullYear();
      const hours = now.getHours().toString().padStart(2, "0"); // Heures avec 2 chiffres
      const minutes = now.getMinutes().toString().padStart(2, "0"); // Minutes avec 2 chiffres
      const seconds = now.getSeconds().toString().padStart(2, "0"); // Secondes avec 2 chiffres
      const formattedDate = `${day}/${month}/${year} à ${hours}:${minutes}:${seconds}`;
      return formattedDate;
    },

    openCashier(caisse) {
      this.caisseToOpen = caisse; // Stockez les informations de la caisse sélectionnée
      this.caisseName = caisse.designation;
      // this.currentDate = this.getCurrentFormattedDate();
      this.updateCurrentDate(); // Appel initial pour afficher l'heure actuelle

      $("#openCashier").modal("show");
      // Rafraîchir l'heure chaque seconde
      this.intervalId = setInterval(() => {
        this.updateCurrentDate();
      }, 1000);
      // const table = $(this.$refs.myTable).DataTable();
    },

    updateCurrentDate() {
      const now = new Date();
      const day = now.getDate().toString().padStart(2, "0"); // Jour avec 2 chiffres
      const month = (now.getMonth() + 1).toString().padStart(2, "0"); // Mois avec 2 chiffres
      const year = now.getFullYear();
      const hours = now.getHours().toString().padStart(2, "0"); // Heures avec 2 chiffres
      const minutes = now.getMinutes().toString().padStart(2, "0"); // Minutes avec 2 chiffres
      const seconds = now.getSeconds().toString().padStart(2, "0"); // Secondes avec 2 chiffres
      const formattedDate = `${day}/${month}/${year} à ${hours}:${minutes}:${seconds}`;
      this.currentDate = formattedDate;
    },

    confirmOpenCashier() {

      if (this.caisseToOpen) {
        const requestBody = {
          user_id: this.user.id, // ID de l'utilisateur (valeur par défaut, à ajuster si nécessaire)
          cashier_id: this.user.id, // ID du caissier (valeur par défaut, à ajuster si nécessaire)
          cash_registers_id: this.caisseToOpen.id, // ID de la caisse
          solde: this.caisseToOpen.solde,
          credits: this.caisseToOpen.credits,
          total_partial: this.caisseToOpen.total_partial,
          totalMtnMomo: this.caisseToOpen.totalMtnMomo,
          totalMoovMomo: this.caisseToOpen.totalMoovMomo,
          totalCeltis: this.caisseToOpen.totalCeltis,
          totalCarteBancaire: this.caisseToOpen.totalCarteBancaire,
          totalCarteCredit: this.caisseToOpen.totalCarteCredit,
          totalTresorPay: this.caisseToOpen.totalTresorPay,
          statut: 0, // Statut (0 pour ouvert, 1 pour fermé)
        };

        console.log("this.caisseToOpen")
        console.log(this.caisseToOpen)

        caisseService
          .openCloseCashRegister(requestBody)
          .then((response) => {
            console.log("Ouverture réussie:", response.data);

            // Mise à jour locale immédiate et robuste
            if (this.caisseToOpen) {
                this.caisseToOpen.statut = 0;
                // Mettre aussi à jour dans la liste principale au cas où caisseToOpen n'est qu'une copie
                const index = this.caisses.findIndex(c => c.id === this.caisseToOpen.id);
                if (index !== -1) {
                    this.$set(this.caisses[index], 'statut', 0);
                }
            }
            
            this.tableKey++; // Force le re-render du tableau

            this.showToast("Ouverture de la caisse effectuée avec succès !", "success");

            // Délai de 500ms pour laisser le temps au backend/DB de se stabiliser
            setTimeout(() => {
              this.loadMyTable();
            }, 500);
          })
          .catch((error) => {
            console.error("Erreur lors de l'ouverture de la caisse", error);
            this.loadMyTable();
          });
      }
    },

    confirmCloseCashier() {

      if (this.caisseToOpen) {
        const requestBody = {
          user_id: this.user.id,
          cashier_id: this.user.id,
          cash_registers_id: this.caisseToOpen.id,
          solde: this.caisseToOpen.solde,
          credits: this.caisseToOpen.credits,
          total_partial: this.caisseToOpen.total_partial,
          totalMtnMomo: this.caisseToOpen.totalMtnMomo,
          totalMoovMomo: this.caisseToOpen.totalMoovMomo,
          totalCeltis: this.caisseToOpen.totalCeltis,
          totalCarteBancaire: this.caisseToOpen.totalCarteBancaire,
          totalCarteCredit: this.caisseToOpen.totalCarteCredit,
          totalTresorPay: this.caisseToOpen.totalTresorPay,
          statut: 1,
        };


        caisseService
          .openCloseCashRegister(requestBody)
          .then((response) => {
            console.log("Fermeture réussie:", response.data);

            // Mise à jour locale immédiate et robuste
            if (this.caisseToOpen) {
                this.caisseToOpen.statut = 1;
                const index = this.caisses.findIndex(c => c.id === this.caisseToOpen.id);
                if (index !== -1) {
                    this.$set(this.caisses[index], 'statut', 1);
                }
            }

            this.tableKey++; // Force le re-render du tableau

            this.showToast("Fermeture de la caisse effectuée avec succès !", "success");

            // Délai de 500ms pour laisser le temps au backend/DB de se stabiliser
            setTimeout(() => {
              this.loadMyTable();
            }, 500);
          })
          .catch((error) => {
            console.error("Erreur lors de la fermeture de la caisse", error);
            this.loadMyTable();
          });

        // Faites une requête Axios pour ouvrir la caisse en utilisant this.caisseToOpen
        // Assurez-vous d'inclure l'ID de la caisse et d'autres données nécessaires
        // Une fois la requête terminée avec succès, fermez le modal
      }
    },

    closeCashier(caisse) {
      this.caisseToOpen = caisse; // Stockez les informations de la caisse sélectionnée
      this.caisseName = caisse.designation;
      // this.currentDate = this.getCurrentFormattedDate();
      this.updateCurrentDate(); // Appel initial pour afficher l'heure actuelle

      $("#closeCashier").modal("show");
      // Rafraîchir l'heure chaque seconde
      this.intervalId = setInterval(() => {
        this.updateCurrentDate();
      }, 1000);
    },



    allocateFunds(caisse) {
      this.uuidCashRegister = caisse.uuid;

      console.log("caisse uuid");
      console.log(this.uuidCashRegister);
      $("#allocateFunds").modal("show");
    },
    // forceCloseCashier() {
    //   $("#forceCloseCashier").modal("show");
    // },

    transfertCashier(caisse) {

      this.caisseToOpen = caisse;
      this.totalCash = parseInt(this.caisseToOpen.solde) + parseInt(this.caisseToOpen.fonds);
      this.totalCredits = this.caisseToOpen.credits;
      this.caisseName = caisse.designation;

      $("#transfertCashier").modal("show");
    },

    openCloseCashRegister() {

      const cashRegister = {
        designation: this.designationCaisse,
        description: this.descriptionCaisse,
      };

      caisseService
        .addCashRegister(cashRegister)
        .then((response) => {
          console.log(response.data.data);
          console.log("Résultat de l'ajout de la  :", response.data.data);

          this.errors = {};
          this.showToast("Caisse ajoutée avec succès !", "success");
          this.designationCaisse = "";
          this.descriptionCaisse = "";

          if (this.table) {
            this.table.destroy();
          }

          this.caisses.push(response.data.data); // Suppose que la réponse contient la nouvelle caisse
          this.$nextTick(() => {
            this.initializeDataTable();
          });
          // Réinitialisez les champs du formulaire


          // this.resetForm();

          // this.$router.push("/compagnie/list");
        })
        .catch((error) => {
          console.log(error);
          if (error.response.status == 422) {
            // La validation a échoué, mettez à jour this.errors avec les erreurs appropriées.
            this.errors = error.response.data.errors;
          }
        });
    },

    // addCashRegister() { // fonction pour ajouter une caisse
    //   const cashRegister = {
    //     designation: this.designationCaisse,
    //     description: this.descriptionCaisse,
    //   };

    //   caisseService
    //     .addCashRegister(cashRegister)
    //     .then((response) => {
    //       console.log(response.data.data);
    //       console.log("Résultat de l'ajout de la  :", response.data.data);

    //       this.caisses.push(response.data.data); // Suppose que la réponse contient la nouvelle caisse
    //       // Réinitialisez les champs du formulaire
    //       this.designationCaisse = "";
    //       this.descriptionCaisse = "";

    //       // this.resetForm();
    //       this.errors = {};
    //       this.showToast("Caisse ajoutée avec succès !", "success");
    //       // this.$router.push("/compagnie/list");

    //     })
    //     .catch((error) => {
    //       console.log(error);
    //       if (error.response.status == 422) {
    //         // La validation a échoué, mettez à jour this.errors avec les erreurs appropriées.
    //         this.errors = error.response.data.errors;
    //       }
    //     });
    // },

    addCashRegister() {
      const cashRegister = {
        designation: this.designationCaisse,
        description: this.descriptionCaisse,
      };

      caisseService
        .addCashRegister(cashRegister)
        .then((response) => {
          console.log(response.data.data);
          console.log("Résultat de l'ajout de la  :", response.data.data);

          // Mise à jour du tableau de données avec la nouvelle caisse
          if (this.table) {
            this.table.destroy();
          }

          this.caisses.push(response.data.data);

          this.$nextTick(() => {
            this.initializeDataTable();
          });


          // Réinitialisez les champs du formulaire
          this.designationCaisse = "";
          this.descriptionCaisse = "";
          this.errors = {};
          this.showToast("Caisse ajoutée avec succès !", "success");

          // Rafraîchissez la table DataTable pour refléter les nouvelles données
        })
        .catch((error) => {
          console.log(error);
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
          }
        });
    },

    addCashRegisterTransfert() {

      console.log(" this.selectedCashiersMain");
      console.log(this.selectedCashiersMain);
      const requestBody = {
        user_id: this.user.id,
        cashier_id: this.user.id,
        cash_registers_id: this.caisseToOpen.id,
        approver_id: this.selectedCashiersMain,
        fonds: this.caisseToOpen.fonds,
        solde: this.caisseToOpen.solde,
        credits: this.caisseToOpen.credits,
        statut: 0,
        is_synced: 0,

      };

      caisseService
        .cashRegisterTransfert(requestBody)
        .then((response) => {
          console.log(response.data.data);
          console.log("Résultat de l'ajout de la  :", response.data.data);

          // Mise à jour du tableau de données avec la nouvelle caisse
          if (this.table) {
            this.table.destroy();
          }

          this.caisses.push(response.data.data);

          this.$nextTick(() => {
            this.initializeDataTable();
          });


          // Réinitialisez les champs du formulaire
          this.errors = {};
          this.showToast("Transfert éffectué avec succès !", "success");

          // Rafraîchissez la table DataTable pour refléter les nouvelles données
        })
        .catch((error) => {
          console.log(error);
          if (this.selectedCashiersMain == "") {

            this.showToast("Veuillez sélectionner un approbateur", "error");
          }
          if (error.response.status == 422) {
            this.errors = error.response.data.errors;
          }
        });
    },


    // getCashiersCashRegister() {
    //   caisseService
    //     .getCashiersCashRegister(this.caisseID)
    //     .then((response) => {
    //       console.log(response.data.data);
    //       this.cashiersCashRegister = response.data.data;
    //       console.log("Résultat des caissiers de la  :", this.cashiersCashRegister);
    //     })
    //     .catch((error) => {
    //       console.log(error);
    //       if (error.response.status == 422) {
    //         this.errors = error.response.data.errors;
    //       }
    //     });
    // },



    // initDataTable() {
    //   if ($.fn.DataTable.isDataTable("#myTable2")) {
    //     $("#myTable2").DataTable().destroy();
    //   }
    //   $("#myTable2").DataTable({
    //     // Configuration de DataTables

    //     dom:
    //       '<"row mb-3"<"col-md-12"B>>' +
    //       '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
    //       '<"row"<"col-md-12"tr>>' +
    //       '<"row"<"col-md-6"i><"col-md-6"p>>',

    //     language: FrenchTranslation, // Utilisez la configuration de traduction en français
    //     buttons: [],
    //   });
    // },

    // formatDate(date) {
    //   const options = { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: 'numeric' };
    //   return new Date(date).toLocaleString('fr-FR', options);
    // },

    formatDate(date) {
      const options = {
        day: "numeric",
        month: "numeric", // Utilisez 'numeric' au lieu de 'long'
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric", // Ajoutez 'second' pour afficher les secondes
      };
      return new Date(date).toLocaleString("fr-FR", options);
    },

    // showToast(message, type) {
    //   this.$toast.success(message, {
    //     position: POSITION.TOP_RIGHT,
    //     timeout: 2000,
    //     bodyStyle: {
    //       borderRadius: "10px",
    //       backgroundColor: "#f0f0f0",
    //       color: "#333",
    //       fontWeight: "bold",
    //     },
    //   });
    // },

    showToast(message, type) {
      const toastOptions = {
        position: POSITION.TOP_RIGHT,
        timeout: 2000,
        bodyStyle: {
          borderRadius: "10px",
          backgroundColor: "#f0f0f0",
          color: "#333",
          fontWeight: "bold",
        },
      };

      // Vérifiez le type de toast et ajustez la couleur en conséquence
      if (type === "success") {
        this.$toast.success(message, toastOptions);
      } else if (type === "error") {
        toastOptions.bodyStyle.backgroundColor = "red"; // Changez la couleur du fond en rouge
        this.$toast.error(message, toastOptions);
      } else {
        this.$toast(message, toastOptions);
      }
    },
  },

  beforeDestroy() {
    // Arrêter de rafraîchir l'heure lorsque le composant est détruit (par exemple, lorsque le modal est fermé)
    clearInterval(this.intervalId);
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

.zebra-table tbody tr:nth-child(odd) {
  background-color: white;
}

.custom-modal {
  max-width: 50%;
  width: 50%;
}

.scheduler-border {
  border: 1px solid #ddd;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  padding: 15px;
  border-radius: 5px;
}

.field-container {
  border: 1px solid #ddd;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 5px;
}

fieldset.scheduler-border {
  border: 1px groove #c4c3c3 !important;
  padding: 0 1.4em 1.4em 1.4em !important;
  margin: 0 0 1.5em 0 !important;
  -webkit-box-shadow: 0px 0px 0px 0px #000;
  box-shadow: 3px 4px 4px 1px #bcbcbc;
}

legend.scheduler-border {
  font-size: 1.2em !important;
  font-weight: bold !important;
  text-align: left !important;
  width: auto;
  padding: 0 10px;
  border-bottom: none;
}

div.dataTables_wrapper div.dataTables_info {
  padding-top: 0.85em !important;
  font-size: 7px !important;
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


table th,
td {
  text-align: left;
}

.text-bold {
  font-weight: bold;
}

.table-bordered {
  border: 1px solid #b6b9bb;
}

.table-bordered th,
.table-bordered td {
  border: 1px solid #b6b9bb;
}

.btn-connexion-green {
  border: 3px solid var(--clr-main) !important;

  box-shadow: none !important;
  font-weight: 700 !important;
  /* font-size: 16px !important; */
  color: white !important;
  background-color: rgb(35, 101, 171);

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

select {
  height: 45px !important;
}

.form-group {
  margin-bottom: -2%;
}

/* .modal-body {
  display: flex;
  flex-direction: column;
}
.row {
  display: flex;
  justify-content: space-between;
}
.col-sm-6 {
  display: flex;
  justify-content: flex-end;
}
.col-md-6 {
  flex: 0;
} */
</style>
