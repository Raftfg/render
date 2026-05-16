<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 col-md-12 grid-margin">
        <div class="card">
          <div class="card-body">
            <h4 class=" text-white rounded p-3 text-center font-weight-bold"
              style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)">
              Liste des paiements remboursable pour le patient
              <span style="text-transform: uppercase">{{ patient.lastname }} {{ patient.firstname }}</span>
            </h4>

            <div class="table-responsive py-1">
              <table id="order-listing" ref="myTableFactures" class="table table-bordered">
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>reference</th>
                    <th>code</th>
                    <th>designation</th>
                    <th>prix </th>
                    <th>quantite</th>
                    <th>amount</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  <tr class="row-hover" v-for="( paymentDetail, index) in  paymentDetails" :key="paymentDetail.id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ paymentDetail.reference }}</td>
                    <td style="text-transform: uppercase">
                      {{ paymentDetail.code }}
                    </td>
                    <td>{{ paymentDetail.designation }}</td>
                    <td>{{ paymentDetail.prix }}</td>
                    <td>{{ paymentDetail.quantite }}</td>
                    <td>{{ paymentDetail.amount }}</td>
                    <td class="text-right" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button id="btnGroupDrop1" type="" style="padding: 0px 10px" class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                          &nbsp;
                          <i class="fa fa-tasks" aria-hidden="true"></i> &nbsp;
                        </button>
                        <div class="dropdown-menu action-button-div" aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">

                          <a  @click="processRefund(paymentDetail)">
                            <button class="dropdown-item font-weight-bold" style="color: black;">
                              <i class="fa fa-plus" aria-hidden="true"></i>
                              Rembourser

                            </button>
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

            </div>
            <!-- <div v-if="indexSpinner" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
              role="status">
              <span class="sr-only">Loading...</span>
            </div> -->
          </div>
        </div>
      </div>
    </div>

  </section>
  
</template>
<script>
import $ from "jquery";
window.$ = $;
window.jQuery = $;

import * as JSZip from "../../../../node_modules/jszip";
window.JSZip = JSZip;
import pdfMake from "pdfmake/build/pdfmake";
import vfsFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = vfsFonts.pdfMake.vfs;
import FrenchTranslation from "@/assets/datatable/French.json";
import "bootstrap/dist/js/bootstrap.bundle.js";
// import { recouvrementService } from "@/_services/facture_services.js";
import { remboursementService } from "@/_services";
import { patientService } from "@/_services";

export default {
  name: "detail",
  props: ["id"],
  
  mounted() {
    // Load DataTables modules after jQuery is fully available globally
    require("datatables.net");
    require("datatables.net-bs4");
    require("datatables.net-buttons");
    require("datatables.net-buttons-bs4");
    
    // Delay button sub-modules to ensure DataTable.Buttons is initialized
    this.$nextTick(() => {
      require("datatables.net-buttons/js/buttons.html5.js");
      require("datatables.net-buttons/js/buttons.print.js");
      require("datatables.net-buttons/js/buttons.colVis.js");
    });
  },
  
  data() {
    return {
      paymentDetail: {
        amount: "",
      },
      paymentDetails: [],
      patients: [],
      patient: {
        lastname: "",
        firstname: "",


      },
    };
  },

  mounted() {

    patientService.getDetailPatient(this.id).then((res) => {
      console.log("ok")
      console.log(res);
      this.patient = res.data.data;
      console.log(this.patient);
      this.patient.id = this.id;
    });

   
    remboursementService.getPaymentDetails(this.id).then((res) => {
      this.paymentDetails = res.data.data;
      console.log(this.paymentDetails);
      this.$nextTick(() => {
        const table = $(this.$refs.myTableFactures).DataTable({
          // Configuration de la table DataTable
          dom:
            '<"row d-flex justify-content-between"<"text-left"B><"text-right"f>>' +
            '<"row"<"col-md-12"tr>>' +
            '<"row d-flex"<"col-md-6"i><"col-md-6"p>>',
          pageLength: 10, // Définir le nombre de résultats par page
          language: FrenchTranslation, // Configuration de la langue
          buttons: [
            {
              extend: "pdfHtml5",
              charset: "utf-8",
              bom: true,
              className: "btn btn-gray btn-sm",
            },
            {
              extend: "excelHtml5",
              charset: "utf-8",
              bom: true,
              className: "btn btn-gray btn-sm",
            },
          ],
        });



        if (table) {
          $(table).DataTable().clear().destroy(); // Détruire DataTables s'il est déjà initialisé
          $(table).DataTable(); // Réinitialiser DataTables
        }
      });
    });

  },

  methods: {
   // Ajoutez cette méthode de remboursement
    async processRefund(paymentDetail) {
      try {
        // Appelez la fonction de remboursement du service
        const response = await remboursementService.processRefund(this.patient.id, paymentDetail.id);

        // Affichez un message de succès ou effectuez d'autres opérations si nécessaire
        console.log(response.data.message);
      } catch (error) {
        // Gérez les erreurs, affichez un message d'erreur, etc.
        console.error("Erreur lors du remboursement", error);
      }
    },
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
/* @import '../../../../node_modules/datatables.net-dt/css/jquery.dataTables.css'; */

@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

/* Styles pour la page d'impression */

/* Styles spécifiques pour l'écran (non imprimé) */
@media screen {
  /* Vous pouvez définir ici les styles pour l'affichage à l'écran */
}

.custom-left-align {
  text-align: left !important;
}

table th,
td {
  text-align: left;
}

.table th {
  background-color: #d6dbd6 !important;
  border: 1px solid #dee2e6;
}

.col-sm-6 p {
  margin-bottom: 2px !important;
}

table td th {
  border-top: 2px solid #ffffff;
}

th,
td {
  text-align: left;
}

.table-bordered {
  border: 1px solid #dee2e6;
}

.table-bordered td {
  border: 1px solid #b6b9bb;
}

th {
  background-color: #caceca;
  border: 1px solid #b6b9bb;
}

select {
  cursor: pointer;
  height: 43px !important;
}


.row-hover:hover {
  cursor: pointer !important;
  background-color: hsl(159, 38%, 25%);
  color: white !important;

  /* Curseur pointeur au survol des lignes du tableau */
}

.bob {
  cursor: pointer !important;
  background-color: hsl(159, 38%, 25%);
  color: white;
  border-radius: 25px;

  /* Curseur pointeur au survol des lignes du tableau */
}

.row-hover:hover td {
  cursor: pointer !important;
  background-color: hsl(159, 38%, 25%);
  color: white !important;
}
</style>
