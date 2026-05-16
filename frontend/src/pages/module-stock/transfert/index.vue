<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-2 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); ">Liste des transferts</h3>
        <div class="card">
          <div class="card-body">
            <div class="d-flex flew-row justify-content-between" id="fixingIssue">
              <router-link to="/transfert/create" class="">
                <button
                  type="submit"
                  class="btn btn-success btn-medpay-green mr-2">
                  Ajouter
                </button>
              </router-link>
              
              <div class="row">
                <div class="form-group form-controls col-12">
                  <select 
                    v-model="filter.store_id"
                    @change="getStockTransfers(filter.store_id)"
                    class="form-control" id="store">
                    <option value="null" selected>Selectionner un magasin </option>
                    <option v-for="store in stores" :key="store.uuid" :value="store.uuid">
                      {{ store.name }}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <div class="table-responsive mt-4">
              <table
                id="order-listing"
                ref="myTable"
                class="table table-bordered"
              >
                <thead>
                  <tr style="background-color: rgb(216, 218, 216)">
                    <th>#</th>
                    <th>Date</th>
                    <th>Stock Source</th>
                    <th>Stock Destination</th>
                    <!-- <th>Nbre Prod.</th> -->
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(supply, index) in stockTransfers" :key="supply.uuid">
                    <td>{{ index + 1 }}</td>
                    <td>{{ supply.created_at }}</td>
                    <td>{{ supply.stock_source.name }}</td>
                    <td>{{ supply.stock_destination.name }}</td>
                    <!-- <td>{{ supply.products_number }}</td> -->
                    <td class="text-right" width="50px">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          id="btnGroupDrop1"
                          type=""
                          style="padding: 0px 10px"
                          class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          &nbsp;
                          <i class="fa fa-tasks" aria-hidden="true"></i> &nbsp;
                        </button>
                        <div
                          class="dropdown-menu action-button-div"
                          aria-labelledby="btnGroupDrop1"
                          style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)"
                        >  
                          <button class="dropdown-item text-success font-weight-bold" @click="details(supply.uuid)">
                            <i class="fa fa-boxes-stacked"></i> Produits
                          </button>    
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
  </section>
</template>
<script>
import $ from "jquery";
import * as JSZip from "../../../../node_modules/jszip";
window.JSZip = JSZip;
import pdfMake from "pdfmake/build/pdfmake";
import vfsFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = vfsFonts.pdfMake.vfs;
import "../../../../node_modules/datatables.net-dt";
import "../../../../node_modules/datatables.net-bs4/js/dataTables.bootstrap4";
import FrenchTranslation from "@/assets/datatable/French.json";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js"; // tres important pour le modal
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js"; // tres important pour le modal

require("datatables.net-dt");

import { storeService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";

export default {
  name: "list-supply",

  data() {
    return {
      filter: {
        store_id: null,
      },
      stockTransfers: [],
      stores: "",
      deleteIndex: null,
      deleteName: "",
      table: null,
      nom: "",
      uuid: "",
    };
  },
  mounted() {
    // $('#store').select2();

    storeService
    .getAllStores()
    .then((res) => {
      this.stores = res.data.data;
      this.filter.store_id = res.data.data[0].uuid;

      //get all stockTransfers related to the first store
      storeService.
      getStockTransfers(res.data.data[0].uuid)
      .then((res) => {
        this.stockTransfers = res.data.data;

        this.$nextTick(() => {
          const table = $(this.$refs.myTable).DataTable({
            "initComplete": function (settings, json) {
                //When the data is fully loaded reduce the margin bottom
                $('#fixingIssue').css('margin-bottom', '-50px');
              },
            dom:
              '<"row mb-3"<"col-md-12"B>>' +
              '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
              '<"row"<"col-md-12"tr>>' +
              '<"row"<"col-md-6"i><"col-md-6"p>>',

            // dom: 'Bfrtip',
            pageLength: 10, // Définir le nombre de résultats par page
            language: FrenchTranslation,
            buttons: [
            ],
            deferRender: true,
          });
        });
      }).catch((error) => {
        console.log(error);
      });
    });
  },
  methods: {
    getStockTransfers(uuid)
    {
      storeService
      .getStockTransfers(uuid).then((res) => {
        this.stockTransfers = res.data.data;
        const table = $(this.$refs.myTable).DataTable();
        table.destroy();

        // Reinitialize DataTable with updated data
        this.$nextTick(() => {
          const newTable = $(this.$refs.myTable).DataTable({
            "initComplete": function (settings, json) {
              // When the data is fully loaded reduce the margin bottom
              $('#fixingIssue').css('margin-bottom', '-40px');
            },
            dom:
              '<"row mb-3"<"col-md-12"B>>' +
              '<"row mb-0"<"col-md-6"l><"col-md-6"f>>' +
              '<"row"<"col-md-12"tr>>' +
              '<"row"<"col-md-6"i><"col-md-6"p>>',
            pageLength: 10,
            language: FrenchTranslation,
            buttons: [],
            deferRender: true,
          });
        });
      }).catch((error) => {
        console.log(error);
      });
    },
    details(uuid) {
      this.$router.push("/transfert/" + uuid + "/products");
    },
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";
select {
  cursor: pointer;
  height: 43px !important;
}

input[type="radio"].demo6 {
  display: none;
}

input[type="radio"].demo6 + label {
  position: relative;
  padding-left: 1.3rem;
}

input[type="radio"].demo6 + label::before,
input[type="radio"].demo6 + label::after {
  display: block;
  position: absolute;
  box-sizing: border-box;
  content: "";
  border-radius: 1rem;
}

input[type="radio"].demo6 + label::before {
  bottom: 0;
  left: 0;
  border: 1px solid #ccc;
  background-color: #eee;
  width: 1rem;
  height: 1rem;
}

input[type="radio"].demo6 + label::after {
  bottom: 3px;
  left: 3px;
  width: calc(1rem - 6px);
  height: calc(1rem - 6px);
}

input[type="radio"].demo6:checked + label::after {
  background-color: #45c28e;
}
input[type="checkbox"].demo2 {
  display: none;
}
input[type="checkbox"].demo2 + label::before {
  content: "";
  border: 1px solid #45c28e;
  padding: 0 0.6rem;
  margin-right: 0.3rem;
}
input[type="checkbox"].demo2:checked + label::before {
  background-color: #45c28e;
}

#order-listing  th:nth-child(4),
#order-listing  td:nth-child(5) {
    width: 50px !important; 
}
#order-listing  th:nth-child(2),
#order-listing  td:nth-child(2) {
    width: 70px !important; 
}
#order-listing  th:nth-child(1),
#order-listing  td:nth-child(1) {
    width: 35px !important; 
}
</style>
