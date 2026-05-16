<template>
  <div class="main-panel">
    <div class="content-wrapper">
      <div class="row">
        <div class="col-md-12 grid-margin stretch-card">
          <div class="card shadow-sm border-0">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="card-title mb-0">Rapport de Paiement</h4>
                <div class="text-right">
                  <h5 class="text-muted small mb-0">{{ hospitalName }}</h5>
                  <span class="badge badge-outline-success small">{{ rapportfullDate }}</span>
                </div>
              </div>

              <!-- Filtres -->
              <div class="bg-light p-3 rounded mb-4">
                <form @submit.prevent="filtre" class="row align-items-end">
                  <div class="col-md-4">
                    <div class="form-group mb-0">
                      <label class="small font-weight-bold">Date de début</label>
                      <input type="date" v-model="startDate" class="form-control form-control-sm shadow-sm" />
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group mb-0">
                      <label class="small font-weight-bold">Date de fin</label>
                      <input type="date" v-model="endDate" class="form-control form-control-sm shadow-sm" />
                    </div>
                  </div>
                  <div class="col-md-4">
                    <button type="submit" class="btn btn-success btn-sm btn-block shadow-sm">
                      <i class="mdi mdi-filter mr-1"></i> Filtrer
                    </button>
                  </div>
                </form>
              </div>

              <!-- Search and Actions -->
              <div class="row mb-3">
                <div class="col-md-8">
                  <!-- Action buttons if needed -->
                </div>
                <div class="col-md-4">
                  <b-form-input
                    v-model="filter"
                    type="search"
                    placeholder="Rechercher dans le rapport..."
                    size="sm"
                    class="shadow-sm border-0 bg-light"
                  ></b-form-input>
                </div>
              </div>

              <div class="table-responsive">
                <b-table
                  hover
                  responsive
                  striped
                  :items="factures"
                  :fields="fields"
                  :current-page="currentPage"
                  :per-page="perPage"
                  :filter="filter"
                  :busy="isBusy"
                  show-empty
                  empty-text="Aucun rapport disponible"
                  class="shadow-sm rounded"
                  @filtered="onFiltered"
                >
                  <!-- Index Slot -->
                  <template #cell(index)="data">
                    {{ (currentPage - 1) * perPage + data.index + 1 }}
                  </template>

                  <!-- Date Slot -->
                  <template #cell(created_at)="data">
                    {{ formaterDate(data.value) }}
                  </template>

                  <!-- Patient Slot -->
                  <template #cell(patient)="data">
                    {{ data.item.lastname }} {{ data.item.firstname }}
                  </template>

                  <!-- Amount Slot -->
                  <template #cell(total_montant)="data">
                    <span class="font-weight-bold">{{ formatNumber(data.value) }}</span>
                  </template>

                  <!-- Total Row at bottom -->
                  <template #custom-foot>
                    <b-tr class="bg-dark text-white font-weight-bold">
                      <b-td colspan="7" class="text-right">MONTANT TOTAL VERSÉ</b-td>
                      <b-td class="text-right text-warning">{{ formatNumber(calculateTotal()) }} FCFA</b-td>
                    </b-tr>
                  </template>

                  <!-- Loading State -->
                  <template #table-busy>
                    <div class="text-center text-success my-2">
                      <b-spinner class="align-middle"></b-spinner>
                      <strong> Chargement...</strong>
                    </div>
                  </template>
                </b-table>

                <!-- Pagination -->
                <div class="d-flex justify-content-between align-items-center mt-4">
                  <div class="text-muted small">
                    Affichage de <strong>{{ factures.length > 0 ? (currentPage - 1) * perPage + 1 : 0 }}</strong> à 
                    <strong>{{ Math.min(currentPage * perPage, totalRows) }}</strong> sur 
                    <strong>{{ totalRows }}</strong> entrées
                  </div>
                  <b-pagination
                    v-model="currentPage"
                    :total-rows="totalRows"
                    :per-page="perPage"
                    align="right"
                    size="sm"
                    class="my-0 shadow-sm"
                  ></b-pagination>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import $ from "jquery";
import * as JSZip from "jszip";
window.JSZip = JSZip;
import pdfMake from "pdfmake/build/pdfmake";
import vfsFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = vfsFonts.pdfMake.vfs;

import jsPDF from "jspdf";
import "jspdf-autotable";

import { factureService } from "@/_services/facture_services.js";
import { patientService } from "@/_services";
import { actsService } from "@/_services/actsmedicals_services.js";
import { centreService } from "@/_services/centres_services.js";

export default {
  name: "payment-rapport",
  data() {
    return {
      factures: [],
      isBusy: false,
      currentPage: 1,
      perPage: 10,
      totalRows: 0,
      filter: null,
      fields: [
        { key: 'index', label: '#', sortable: true },
        { key: 'created_at', label: 'Date', sortable: true },
        { key: 'auteur', label: 'Auteur', sortable: true },
        { key: 'caisse', label: 'Caisse', sortable: true },
        { key: 'reference', label: 'Référence', sortable: true },
        { key: 'mode_payement', label: 'Mode', sortable: true },
        { key: 'patient', label: 'Patient', sortable: true },
        { key: 'total_montant', label: 'Montant versé', sortable: true, tdClass: 'text-right' }
      ],
      today: null,
      startDate: "",
      endDate: "",
      rapportfullDate: "",
      hospitalName: "",
      activeCenter: null,
      user: JSON.parse(localStorage.getItem("user")),
      patients: [],
      acts: [],
    };
  },

  mounted() {
    if (this.user && this.user.idcentre) {
      centreService.getCentres(this.user.idcentre).then((res) => {
        this.activeCenter = res.data;
        if (this.activeCenter) {
          this.hospitalName = this.activeCenter.nom;
        }
      });
    }

    const date = new Date();
    const dateCurrent = date.getDate().toString().padStart(2, '0');
    const monthCurrent = (date.getMonth() + 1).toString().padStart(2, '0');
    const yearCurrent = date.getFullYear();
    this.rapportfullDate = `${dateCurrent}/${monthCurrent}/${yearCurrent}`;
    this.today = `${yearCurrent}-${monthCurrent}-${dateCurrent}`;

    patientService.getAllPatients().then((res) => {
      this.patients = res.data.data;
    });

    actsService.getAllActes().then((res) => {
      this.acts = res.data.data;
    });

    this.loadData();
  },

  methods: {
    loadData() {
      this.isBusy = true;
      factureService.getAllFatures().then((res) => {
        this.factures = res.data.data;
        this.totalRows = this.factures.length;
        this.isBusy = false;
      }).catch(err => {
        console.error(err);
        this.isBusy = false;
      });
    },

    onFiltered(filteredItems) {
      this.totalRows = filteredItems.length;
      this.currentPage = 1;
    },

    calculateTotal() {
      return this.factures.reduce((acc, f) => acc + (parseFloat(f.total_montant) || 0), 0);
    },

    formaterDate(date) {
      if (!date) return '-';
      const options = { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" };
      return new Date(date).toLocaleDateString("fr-FR", options);
    },

    formatNumber(num) {
      return new Intl.NumberFormat('fr-FR').format(num);
    },

    filtre() {
      if (!this.startDate || !this.endDate) {
        this.$toast.error("Veuillez choisir une periode pour filtrer!");
        return;
      }

      const startDate = new Date(this.startDate);
      const endDate = new Date(this.endDate);

      if (startDate > endDate) {
        this.$toast.error("La date de début doit être antérieure ou égale à la date de fin !");
        return;
      }

      this.isBusy = true;
      const formData = {
        date_debut: this.startDate,
        date_fin: this.endDate,
      };

      factureService.filtreDate(formData).then((res) => {
        this.factures = res.data.data;
        this.totalRows = this.factures.length;
        this.isBusy = false;
      }).catch((error) => {
        console.error(error);
        this.isBusy = false;
      });
    }
  }
};
</script>

<style scoped>
.main-panel {
  background-color: #f8f9fa;
}
.card {
  border-radius: 15px;
}
.table th {
  background-color: #2c4156;
  color: white;
  border: none;
}
.badge-outline-success {
  color: #1bcfb4;
  border: 1px solid #1bcfb4;
  padding: 5px 10px;
}
</style>
