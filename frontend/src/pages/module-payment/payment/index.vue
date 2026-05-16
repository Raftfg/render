<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 col-md-12 grid-margin">
        <div class="card">
          <div class="card-body">
            <h4 class=" text-white rounded p-3 text-center font-weight-bold"
              style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)">
              Liste des factures
            </h4>

            <form class="forms-sample mt-3 mt-4">
              <div class="row">
                <div class="form-group col-lg-4 col-md-4 col-sm-12">
                  <label for="date_debut">Date début</label>
                  <input type="date" class="form-control" id="date_debut" :max="today" v-model="startDate"
                    name="date_debut" @input="getAllFactures" />
                </div>
                <div class="form-group col-lg-4 col-md-4 col-sm-12">
                  <label for="date_fin">Date fin</label>
                  <input type="date" :disabled="endDateDisabled" @input="getAllFactures" class="form-control"
                    id="date_fin" v-model="endDate" name="date_fin" :max="today" />
                </div>
                <div class="form-group col-lg-4 col-md-4 col-sm-12">
                  <label for="statut">Statut</label>
                  <select class="form-control" v-model="statutFacture" name="statut" @change="getAllFactures">
                    <option value="">Sélectionner</option>
                    <option value="1">Payé</option>
                    <option value="0">Impayé</option>
                  </select>
                </div>
              </div>
            </form>
            <div v-if="indexSpinnerPDF" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
              role="status">
              <span class="sr-only">Loading...</span>
            </div> <!-- Action Bar -->
            <div class="row mb-3 mt-4">
              <div class="col-md-8 d-flex align-items-center">
                <button @click="exportToExcel" class="btn btn-outline-success btn-sm mr-2 shadow-sm">
                  <i class="mdi mdi-file-excel"></i> Excel
                </button>
                <button @click="exportToPDF" class="btn btn-outline-danger btn-sm shadow-sm">
                  <i class="mdi mdi-file-pdf"></i> PDF
                </button>
              </div>
              <div class="col-md-4">
                <b-input-group size="sm" class="custom-search-container">
                  <b-input-group-prepend is-text>
                    <i class="mdi mdi-magnify text-muted"></i>
                  </b-input-group-prepend>
                  <b-form-input v-model="filter" type="search" placeholder="Rechercher une facture..."
                    class="custom-input" @input="getAllFactures"></b-form-input>
                  <b-input-group-append>
                    <b-button :disabled="!filter" @click="clearSearch" variant="primary" class="custom-btn">
                      Effacer
                    </b-button>
                  </b-input-group-append>
                </b-input-group>
              </div>
            </div>

            <!-- New b-table display -->
            <div class="table-responsive py-1">
              <b-table hover responsive :items="factures" :fields="fields" :current-page="currentPage"
                :per-page="perPage" :filter="filter" :busy="isBusy" head-variant="light" class="shadow-sm rounded"
                show-empty empty-text="Aucune facture trouvée" @filtered="onFiltered">
                <!-- Index Slot -->
                <template #cell(index)="data">
                  {{ (currentPage - 1) * perPage + data.index + 1 }}
                </template>

                <!-- Date Slot -->
                <template #cell(created_at)="data">
                  <span class="font-weight-bold">{{ formaterDate(data.value) }}</span>
                </template>

                <!-- Status Slot -->
                <template #cell(paid)="data">
                  <b-badge :variant="data.value == 1 ? 'success' : 'danger'" pill class="px-3 py-2">
                    {{ data.value == 1 ? 'Payée' : 'Impayée' }}
                  </b-badge>
                </template>

                <!-- Mode Slot -->
                <template #cell(mode_payements_id)="data">
                  <span class="text-uppercase small font-weight-bold">
                    {{ getPaymentMode(data.value) }}
                  </span>
                </template>

                <!-- Patient Slot -->
                <template #cell(patient)="data">
                  <div class="d-flex flex-column">
                    <span class="font-weight-bold text-dark">{{ data.item.firstname }} {{ data.item.lastname }}</span>
                  </div>
                </template>

                <!-- Amount Slots -->
                <template #cell(montant_total)="data">
                  {{ data.item.type == 'P' ? formatNumberDecimal(parseFloat(data.value)) :
                    formatNumber(parseInt(data.value)) }}
                </template>

                <template #cell(montant_assurance)="data">
                  {{ data.item.type == 'P' ? formatNumberDecimal(parseFloat(data.value)) :
                    formatNumber(parseInt(data.value)) }}
                </template>

                <template #cell(montant_paye)="data">
                  {{ data.item.type == 'P' ? formatNumberDecimal(parseFloat(data.value)) :
                    formatNumber(parseInt(data.value)) }}
                </template>

                <!-- Actions Slot -->
                <template #cell(actions)="data">
                  <b-dropdown size="sm" variant="link" no-caret toggle-class="medkey-action-toggle">
                    <template #button-content>
                      <i class="mdi mdi-dots-vertical"></i>
                    </template>
                    <b-dropdown-item @click="generateAndOpenPDF(data.item)" class="text-info font-weight-bold">
                      <i class="mdi mdi-eye mr-2"></i> Visualiser Facture
                    </b-dropdown-item>
                    <b-dropdown-divider v-if="data.item.paid == 0"></b-dropdown-divider>
                    <b-dropdown-item v-if="data.item.paid == 0 && data.item.type == 'A'" to="/caisse/payement" class="text-success font-weight-bold">
                      <i class="mdi mdi-cash-register mr-2"></i> Aller à la Caisse
                    </b-dropdown-item>
                    <b-dropdown-item v-if="data.item.paid == 0 && data.item.type == 'P'" to="/pharmacy/sale" class="text-warning font-weight-bold">
                      <i class="mdi mdi-pill mr-2"></i> Aller à la Pharmacie
                    </b-dropdown-item>
                  </b-dropdown>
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
              <div class="d-flex justify-content-between align-items-center mt-3 px-2">
                <div class="text-muted small">
                  Affichage de {{ (currentPage - 1) * perPage + 1 }} à {{ Math.min(currentPage * perPage, totalRows) }}
                  sur {{
                    totalRows }} entrées
                </div>
                <b-pagination v-model="currentPage" :total-rows="totalRows" :per-page="perPage" align="right" size="sm"
                  class="my-0 shadow-sm"></b-pagination>
              </div>
            </div>
          </div>
          <div v-if="indexSpinner" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
            role="status">
            <span class="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    </div>


    <div class="modal fade" id="showDetail" tabindex="-1" role="dialog" aria-labelledby="showDetailLabel"
      aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-xl" role="document">
        <div class="modal-content bg-white">
          <div class="modal-body" id="print-section" ref="modalContent" style="min-height: 100px !important">
            <div class="container-fluid">
              <div class="row mb-2 mr-0 ml-0 col-sm-12">
                <div class="col-sm-4"></div>
                <div class="col-sm-12 d-flex justify-content-between">
                  <img src="../../../assets/images/santee.png" alt="logo" class=""
                    style="width: 180px !important; height: 50px !important; order: 2" />
                  <img src="../../../assets/images/medkey4.png" alt="logo" class=""
                    style="width: 130px !important; height: 50px !important; order: 1" />
                </div>
              </div>

              <hr style="background-color: rgb(156, 151, 151)" class="mt-n2" />

              <div class="row mb-1">
                <div class="col-sm-6">
                  <h4><strong> PARTIE VERSANTE</strong></h4>
                  <p>
                    <strong> {{ patient.lastname }} {{ patient.firstname }}</strong>
                  </p>

                  <p>{{ patient.maison }}</p>
                  <p>{{ patient.phone }}</p>
                  <p>
                    <strong>IPP :</strong> {{ patient.ipp }} |
                    <strong> IEP : {{ patient.iep }} </strong>
                  </p>
                </div>
                <div class="col-sm-6 text-right">
                  <h4>
                    <strong> N° {{ reference }}</strong>
                  </h4>
                  <p>
                    <strong>Date : {{ formatDate(date) }}</strong>
                  </p>
                  <p><strong>{{ hospital.name || 'HOPITAL' }}</strong></p>
                  <p>{{ hospital.address || '' }}</p>
                </div>
              </div>

              <div class="table-responsive">
                <table class="table table-bordered">
                  <thead>
                    <tr>
                      <th>Mode</th>
                      <th>code</th>
                      <th>Désignation</th>
                      <th>Quantité</th>
                      <th>Prix unitaire</th>
                      <th>Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(factureDetail, index) in factureDetails" :key="index">
                      <td>
                        <span v-if="factureDetail.mode_payements_id == 1">ESPECE</span>
                        <span v-else-if="factureDetail.mode_payements_id == 2">MOBILE MONEY</span>
                        <span v-else-if="factureDetail.mode_payements_id == 3">MOOV MONEY</span>
                        <span v-else-if="factureDetail.mode_payements_id == 4">CELTIS</span>
                        <span v-else-if="factureDetail.mode_payements_id == 5">CARTE BANCAIRE</span>
                        <span v-else-if="factureDetail.mode_payements_id == 6">CARTE DE CRÉDIT</span>
                        <span v-else-if="factureDetail.mode_payements_id == 7">PAIEMENT TRESORPAY</span>
                        <span v-else-if="factureDetail.mode_payements_id == 8">PAIEMENT A CREDIT</span>
                      </td>
                      <td>
                        <span v-if="factureDetail.code === null">AAAAA</span>
                        <span v-else> {{ factureDetail.code }}</span>
                      </td>

                      <td>
                        {{ factureDetail.designation }}
                      </td>
                      <td>{{ factureDetail.quantite }}</td>
                      <td>{{ factureDetail.prix }}</td>
                      <td>
                        {{ formatNumber(factureDetail.prix * factureDetail.quantite) }}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colspan="5" class="text-right">
                        <strong>Montant Total (+) </strong>
                      </td>
                      <td>
                        <strong>{{ formatNumber(calculerMontantTotal()) }} FCFA</strong>
                      </td>
                    </tr>
                    <tr>
                      <td colspan="5" class="text-right">
                        <strong> Total Prise en charge (-)</strong>
                      </td>
                      <td>
                        <strong>{{ formatNumber(this.assurancePourcentage) }} FCFA</strong>
                      </td>
                    </tr>

                    <!-- <tr v-if="mode_payements_id == 3">

                      <td colspan="5" class="text-right"><strong> Fedapay fees (+)</strong></td>

                      <td><strong>{{ formatNumber((montantPaye - (calculerMontantTotal() - 0))) }}
                          FCFA</strong></td>
                    </tr>


                    <tr v-if="mode_payements_id == 2">

                      <td colspan="5" class="text-right"><strong> Kkiapay fees (+)</strong></td>

                      <td><strong>{{ formatNumber((montantPaye - (calculerMontantTotal() - 0))) }}
                          FCFA</strong></td>
                    </tr> -->

                    <tr>
                      <td colspan="5" class="text-right" style="background-color: rgb(213, 219, 218)">
                        <strong>Montant Total Versé</strong>
                      </td>
                      <td style="background-color: rgb(213, 219, 218)">
                        <strong>{{
                          formatNumber(
                            calculerMontantTotal() - this.assurancePourcentage
                          )
                        }}
                          FCFA</strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div class="row mt-1">
                <div class="col-sm-6">
                  <p>
                    Arrête la présente facture à la somme de :
                    <strong>{{
                      convertNumberToLetter(
                        formatNumber(calculerMontantTotal() - this.assurancePourcentage)
                      )
                    }}
                      FCFA
                    </strong>
                  </p>

                  <div>
                    <router-link v-if="qrCodeUrl" :to="{
                      name: 'billing.facture.details',
                      params: { reference: reference },
                      path: '/facture' + $route.path,
                    }" target="_blank">
                      <img :src="qrCodeUrl" alt="QR Code" style="height: 60px" />
                    </router-link>
                  </div>
                </div>
                <div class="col-sm-6 text-right">
                  <p><strong> Le Chef Caissier </strong></p>
                  <img src="@/assets/images/signature.png" style="width: 80px" />
                  <p><strong> Félicien DAGBOGBO </strong></p>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer d-flex justify-content-between col-12 flex-row">
            <button type="button" class="btn btn-danger btn-medpay-gray" data-dismiss="modal">
              Annuler
            </button>

            <button type="button" class="btn btn-success btn-medpay-green" @click="printModal">
              Imprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<script>
import $ from "jquery";
import * as JSZip from "jszip";
window.JSZip = JSZip;
import pdfMake from "pdfmake/build/pdfmake";
import vfsFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = vfsFonts.pdfMake.vfs;

import { factureService } from "@/_services/facture_services.js";
import { patientService } from "@/_services";

import jsPDF from "jspdf";
import "jspdf-autotable";
import QRCode from "qrcode";
import { ToWords } from 'to-words';

import image1Src from "@/assets/images/medkey4.png";
import image2Src from "@/assets/images/santee.png";
import payerState from "@/assets/images/payer.png";
import nonPayerState from "@/assets/images/nonpayer.png";

export default {
  name: "list-facture",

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
        { key: 'paid', label: 'Status', sortable: true },
        { key: 'iep', label: 'IEP', sortable: true },
        { key: 'reference', label: 'Référence', sortable: true },
        { key: 'mode_payements_id', label: 'Mode', sortable: true },
        { key: 'patient', label: 'Patient', sortable: true },
        { key: 'montant_total', label: 'Montant facturé', sortable: true, tdClass: 'text-right' },
        { key: 'montant_assurance', label: 'Montant assuré', sortable: true, tdClass: 'text-right' },
        { key: 'montant_paye', label: 'Montant payé', sortable: true, tdClass: 'text-right' },
        { key: 'actions', label: 'Actions', tdClass: 'text-center' }
      ],
      table: null,
      statutFacture: "",
      factureDetails: [],
      nom: "",
      patientId: "",
      patient: {},
      patients: [],
      pourcentage: "",
      indexSpinner: false,
      indexSpinnerPDF: false,
      id: "",
      assurance: [],
      signataires_data: [],
      date: "",
      today: null,
      prenom: "",
      nomCentre: "",
      code: "",
      startDate: "",
      endDate: "",
      endDateDisabled: true,
      referenceFacture: null,
      autre: "",
      prix: "",
      quantite: "",
      montant: "",
      mode_payement: "",
      mode_payements_id: "",
      total_montant: "",
      payement_id: "",
      nomActeResult: "",
      nomsActes: [],
      acts: [],
      facturesReference: [],
      assurancePourcentage: null,
      hospital: JSON.parse(localStorage.getItem('hospital')) || {},
      pourcentageIndigence: null,
      totalPriseEncharge: "",
      difference: "",
      qrCodeUrl: "",
      fees: "",
      reference: "",
      montantPaye: "",
      tableFactures: null,
    };
  },

  mounted() {
    // grisé le reste des dates supérieures à la date today
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
    const day = currentDate.getDate().toString().padStart(2, "0");
    this.today = `${year}-${month}-${day}`;

    //   .getAllPatients()
    //   .then((res) => {
    //     this.patients = res.data.data;
    //     // console.log(this.patients);
    //   })

    // actsService.getAllActes().then((res) => {
    //   this.acts = res.data.data;
    // });

    this.getAllFactures();

  },

  methods: {

    onFiltered(filteredItems) {
      this.totalRows = filteredItems.length;
      this.currentPage = 1;
    },

    getPaymentMode(id) {
      const modes = {
        1: 'ESPECE',
        2: 'MTN MOBILE MONEY',
        3: 'MOOV MONEY',
        4: 'CELTIS',
        5: 'CARTE BANCAIRE',
        6: 'CARTE CREDIT',
        7: 'TRESORPAY',
        8: 'PAIEMENT A CREDIT'
      };
      return modes[id] || '-';
    },

    exportToExcel() {
      const headers = ['#', 'Date', 'Status', 'IEP', 'Référence', 'Mode', 'Patient', 'Montant brut', 'Montant assuré', 'Montant payé'];
      const headerString = headers.join(';');
      let csvContent = "";

      if (this.factures && this.factures.length > 0) {
        const rows = this.factures.map((f, i) => ({
          '#': i + 1,
          'Date': this.formaterDate(f.created_at),
          'Status': f.paid == 1 ? 'Payée' : 'Impayée',
          'IEP': f.movments_id,
          'Référence': f.reference,
          'Mode': this.getPaymentMode(f.mode_payements_id),
          'Patient': `${f.firstname} ${f.lastname}`,
          'Montant facturé': f.montant_total,
          'Montant assuré': f.montant_assurance,
          'Montant payé': f.montant_paye
        }));
        csvContent = '\n' + rows.map(row => Object.values(row).join(';')).join('\n');
      }

      const blob = new Blob([headerString + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "liste_factures.csv");
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    exportToPDF() {
      const doc = new jsPDF('l', 'mm', 'a4');
      const columns = this.fields.filter(f => f.key !== 'actions').map(f => f.label);
      const rows = this.factures.map((f, i) => [
        i + 1,
        this.formaterDate(f.created_at),
        f.paid == 1 ? 'Payée' : 'Impayée',
        f.movments_id,
        f.reference,
        this.getPaymentMode(f.mode_payements_id),
        `${f.firstname} ${f.lastname}`,
        f.montant_total,
        f.montant_assurance,
        f.montant_paye
      ]);

      doc.autoTable({
        head: [columns],
        body: rows,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [1, 28, 97] }
      });
      doc.save('liste_factures.pdf');
    },

    generateQRCode(reference) {
      const base = location.origin;
      // reference = this.referenceFacture;
      const invoiceDetailsUrl = `${base}/facture/details/${reference}`;

      QRCode.toDataURL(invoiceDetailsUrl, { errorCorrectionLevel: "L" }, (err, url) => {
        if (err) {
          console.error(err);
          return;
        }

        this.qrCodeUrl = url; //  genere le code QR
        // console.log("this.qrCodeUrl");
        // console.log(this.qrCodeUrl);
      });
    },
    formaterDate(date) {
      const options = { day: "2-digit", month: "2-digit", year: "numeric" };
      const formattedDate = new Date(date).toLocaleDateString("fr-FR", options);

      const day = new Date(date).toLocaleDateString("fr-FR", { day: "2-digit" });
      const month = new Date(date).toLocaleDateString("fr-FR", { month: "2-digit" });
      const year = new Date(date).toLocaleDateString("fr-FR", { year: "numeric" });

      const formattedTime = new Date(date).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });

      return `${day}/${month}/${year} à ${formattedTime}`;
    },

    convertToWords(number) {
      // Vérifiez si l'entrée est un nombre valide
      const parsedNumber = parseFloat(number);
      if (isNaN(parsedNumber)) {
        return 'Nombre non valide';
      }
      // Utilisez to-words avec l'option localeCode
      const toWords = new ToWords({
        localeCode: 'fr-FR',
      });
      // Convertissez le nombre en mots
      const numberInWords = toWords.convert(parsedNumber);
      // Convertir en lettres minuscules
      const lowercaseWords = numberInWords.toLowerCase();
      return lowercaseWords;
    },



    generateAndOpenPDF(facture) {

      this.indexSpinnerPDF = true
      // Create a new jsPDF instance with portrait orientation
      this.reference = facture.reference;
      factureService
        .getDetailFacture(facture.reference)
        .then((res) => {

          this.indexSpinnerPDF = false;
          this.facturesReference = res.data.data;
          this.signataires_data = res.data.signataires;

          console.log("this.signataires_data");
          console.log(this.signataires_data);
          if (this.facturesReference.length > 0) {

            this.generateQRCode(facture.reference);

            const pdfDoc = new jsPDF({
              orientation: "portrait",
            });

            // ... Votre code précédent ...

            const image1Width = pdfDoc.internal.pageSize.getWidth() * 0.1; // 10% de la largeur de la page
            const image1Height = pdfDoc.internal.pageSize.getHeight() * 0.06; // 6% de la hauteur de la page
            pdfDoc.addImage(image1Src, "PNG", 10, 10, image1Width, image1Height);

            // Ajoutez la deuxième image
            const image2Width = pdfDoc.internal.pageSize.getWidth() * 0.22; // 22% de la largeur de la page
            const image2Height = pdfDoc.internal.pageSize.getHeight() * 0.055; // 5.2% de la hauteur de la page
            const image2X = pdfDoc.internal.pageSize.getWidth() - 6 - image2Width; // Poussez vers la droite (ajustez selon vos besoins)
            const image2Y = 13; // Poussez légèrement vers le bas (ajustez selon vos besoins)
            pdfDoc.addImage(image2Src, "PNG", image2X, image2Y, image2Width, image2Height);

            // Ajoutez la ligne après les images
            const lineY = 10 + Math.max(image1Height, image2Height) + 2; // Ajustez la position verticale
            pdfDoc.setDrawColor(202, 205, 207); // Couleur de la ligne
            pdfDoc.setLineWidth(0.5); // Ajustez l'épaisseur de la ligne
            pdfDoc.line(10, lineY, pdfDoc.internal.pageSize.getWidth() - 10, lineY);

            //informations partie versante et hopital

            const partieVersanteText = [
              "PARTIE VERSANTE :",
              this.facturesReference[0].firstname + " " + this.facturesReference[0].lastname,
              "IPP : " + this.facturesReference[0].ipp,
              "IEP : " + this.facturesReference[0].iep,
              this.facturesReference[0].emergency_contac + (this.facturesReference[0].phone ? " / " + this.facturesReference[0].phone : ''),

            ];

            const partieVersanteX = 10; // Ajustez la position à gauche
            let partieVersanteY = lineY + 10; // Ajustez la position verticale

            // Assurez-vous que partieVersanteText est défini et est un tableau de chaînes de caractères valides
            if (partieVersanteText && Array.isArray(partieVersanteText)) {
              const lineHeight = 5; // Ajustez la hauteur de chaque ligne
              pdfDoc.setFontSize(12); // Ajustez la taille de police
              // Parcourez le tableau partieVersanteText
              for (let i = 0; i < partieVersanteText.length; i++) {
                const line = partieVersanteText[i];

                // Si c'est le troisième élément, séparez "IPP :" du nombre et dessinez-les individuellement
                if (i === 2 || i === 3) {
                  const keyword = i === 2 ? "IPP :" : "IEP :";
                  const keywordIndex = line.indexOf(keyword); // Trouvez l'index de "IPP :" ou "IEP :"
                  const keywordText = line.substring(0, keywordIndex + keyword.length); // Partie fixe "IPP :" ou "IEP :"
                  const keywordNumber = line.substring(keywordIndex + keyword.length); // Partie dynamique (le nombre)

                  pdfDoc.setFont("Helvetica", "bold"); // Mettez "IPP :" ou "IEP :" en gras
                  pdfDoc.text(keywordText, partieVersanteX, partieVersanteY, { lineHeight });

                  // Réinitialisez la police pour dessiner le nombre sans gras
                  pdfDoc.setFont("Helvetica", "normal");
                  pdfDoc.text(
                    keywordNumber,
                    partieVersanteX + pdfDoc.getTextWidth(keywordText) + 2,
                    partieVersanteY,
                    { lineHeight }
                  );
                } else {
                  // Utilisez setFont pour mettre la première et la deuxième valeur en gras
                  if (i === 0 || i === 1) {
                    pdfDoc.setFont("Helvetica", "bold");
                  } else {
                    pdfDoc.setFont("Helvetica", "normal");
                  }

                  pdfDoc.text(line, partieVersanteX, partieVersanteY, { lineHeight });
                }

                if (i === 0) {
                  partieVersanteY += lineHeight + 3; // Ajoutez un espace après la première ligne
                } else {
                  partieVersanteY += lineHeight + 1; // Incrémentez la position verticale pour la prochaine ligne
                }
              }
            }

            // Ajoutez les autres informations à droite
            const autresInformationsText = [
              "FACTURE N°" + facture.reference,
              "Date : " + this.formaterDate(facture.created_at),
              this.hospital.name || "HOPITAL",
              this.hospital.address || "",
              // "Tél : " + (this.hospital.phone || ""),
            ];

            const maxWidth = pdfDoc.internal.pageSize.getWidth() - 10; // Largeur maximale pour le texte
            const lineHeight = 5; // Ajustez la hauteur de chaque ligne
            const lineSpacing = 1; // Ajoutez un espacement vertical fixe

            let autresInformationsY = lineY + 10; // Ajustez la position verticale

            // Assurez-vous que autresInformationsText est défini et est un tableau de chaînes de caractères valides
            if (autresInformationsText && Array.isArray(autresInformationsText)) {
              pdfDoc.setFontSize(11); // Ajustez la taille de police

              for (let i = 0; i < autresInformationsText.length; i++) {
                const line = autresInformationsText[i];

                // Utilisez setFont pour mettre en gras le premier, deuxième et troisième élément
                if (i === 0 || i === 1 || i === 2 || i === 3 || i === 4) {
                  pdfDoc.setFont("Helvetica", "bold");
                } else {
                  pdfDoc.setFont("Helvetica", "normal");
                }
                const textWidth = pdfDoc.getTextWidth(line);
                const textX = maxWidth - textWidth; // Ajustez la position pour aligner à droite
                pdfDoc.text(line, textX, autresInformationsY, { lineHeight, align: "left" });
                autresInformationsY += lineHeight + lineSpacing; // Incrémentez la position verticale pour la prochaine ligne
              }
            }

            if (this.facturesReference && this.facturesReference.length > 0) {
              // ... Votre code existant

              const columns = [
                { content: "Code", styles: { halign: "left" } },
                {
                  content: facture.type === "A" ? "Description prestation(s)" : "Description produit(s)",
                  styles: { halign: "left" },
                },
                { content: "Quantité", styles: { halign: "center" } },
                { content: "Prix unitaire", styles: { halign: "right" } },
                { content: "Montant", styles: { halign: "right" } },
              ];

              const totalBlockHeight =
                10 +
                Math.max(image1Height, image2Height) +
                2 +
                10 +
                lineHeight * partieVersanteText.length +
                10 +
                lineHeight * autresInformationsText.length;
              const margin = { top: totalBlockHeight, right: 10, bottom: 0, left: 10 };

              var rows = [];
              var total = 0;
              for (var i = 0; i < this.facturesReference.length; i++) {
                var amount = facture.type === 'A'
                  ? parseInt(this.facturesReference[i].amount)
                  : parseFloat(this.facturesReference[i].amount);
                var row = [
                  this.facturesReference[i].code,
                  this.facturesReference[i].designation,
                  this.formatNumber(this.facturesReference[i].quantite),
                  facture.type === 'A'
                    ? this.formatNumber(parseInt(this.facturesReference[i].prix))
                    : this.formatNumberDecimal(parseFloat(this.facturesReference[i].prix)),
                  facture.type == 'A'
                    ? this.formatNumber(amount)
                    : this.formatNumberDecimal(amount),
                ];

                total += amount;
                rows.push(row);
              }
              const montantPriseEnCharge = total * (this.facturesReference[0]['percentageassurance'] || 0);
              let montantTotalVerse = this.facturesReference[0]['partial_amount'] !== null
                ? this.facturesReference[0]['partial_amount']
                : total - montantPriseEnCharge;

              if (this.facturesReference[0]['mode_payements_id'] == 8) {
                montantTotalVerse = 0;
              }

              rows.push([
                { content: 'Montant total (+)', colSpan: 4, styles: { fontStyle: 'bold', halign: 'left', textColor: [0, 0, 0] } },

                { content: facture.type === 'A' ? this.formatNumber(total) : this.formatNumberDecimal(total) + " FCFA", colSpan: 1, styles: { fontStyle: 'bold', halign: 'right', textColor: [0, 0, 0] } },
              ]);

              rows.push([
                { content: 'Montant de la prise en charge (-)', colSpan: 4, styles: { fontStyle: 'bold', halign: 'left', textColor: [0, 0, 0] } },

                { content: facture.type === 'A' ? this.formatNumber(montantPriseEnCharge) : this.formatNumberDecimal(montantPriseEnCharge) + " FCFA", colSpan: 1, styles: { fontStyle: 'bold', halign: 'right', textColor: [0, 0, 0] } },
              ]);

              rows.push([
                { content: 'Montant total versé', colSpan: 4, styles: { fontStyle: 'bold', halign: 'left', fillColor: [44, 65, 86], textColor: [255, 255, 255] } },

                { content: facture.type === 'A' ? this.formatNumber(parseInt(montantTotalVerse)) : this.formatNumberDecimal(parseFloat(montantTotalVerse)) + " FCFA", colSpan: 1, styles: { fontStyle: 'bold', halign: 'right', fillColor: [44, 65, 86], textColor: [255, 255, 255] } },
              ]);

              // Créez la table avec autoTable

              pdfDoc.autoTable({
                head: [columns],
                body: rows,
                startY: 82,
                margin: margin,
                theme: "grid",
                styles: {
                  fontSize: 11,
                  lineWidth: 0.2,
                  lineColor: [169, 169, 169],
                  textColor: [0, 0, 0],
                },
                headStyles: {
                  fillColor: [44, 65, 86],
                  textColor: [255, 255, 255],
                  valign: "middle",
                },
                columnStyles: {
                  0: { halign: "left" }, // Colonne 'Date'
                  1: { halign: "left" }, // Colonne 'Référence'
                  2: { halign: "center" },
                  3: { halign: "right" },
                  4: { halign: "right" },
                },
                rowStyles: {
                  5: { fontStyle: 'bold' }, // Index 5 corresponds à la première ligne ajoutée
                  6: { fontStyle: 'bold' }, // Index 6 correspond à la deuxième ligne ajoutée
                  7: { fontStyle: 'bold' }, // Index 7 correspond à la troisième ligne ajoutée
                },
                didDrawPage: function (data) {
                  // ... Gestion de la page
                  // var pageNumber = data.pageNumber;
                  // var pageCount = pdfDoc.internal.getNumberOfPages();
                  // var pageHeight = pdfDoc.internal.pageSize.height;
                  // var pageWidth = pdfDoc.internal.pageSize.width;

                  // pdfDoc.setFont('Helvetica', 'normal');
                  // pdfDoc.setFontSize(10);
                  // pdfDoc.setDrawColor(0);

                  // pdfDoc.setLineWidth(0.2);
                  // pdfDoc.line(20, pageHeight - 15, pageWidth - 20, pageHeight - 15);
                  // pdfDoc.text(`Page ${pageNumber} / ${pageCount}`, 20, pageHeight - 10);

                },
              });



              const pageWidth = pdfDoc.internal.pageSize.getWidth();


              // Ajoutez la phrase au-dessus du tableau

              pdfDoc.setFont("helvetica", "bold");



              // Utilisez autoTable pour obtenir la largeur du texte
              const phraseAvecMontant = "Arrêté la présente facture à la somme de: " +
                (facture.type === 'A' ? this.convertNumberToLetter(montantTotalVerse) : this.convertToWords(montantTotalVerse)) +
                " FCFA";
              const marginLeft = 10; // Ajustez la marge à gauche selon vos besoins
              const lineHeight = 5; // Ajustez la hauteur de chaque ligne
              const qrCodeSize = 15; // Ajustez la taille du QR Code selon vos besoins
              const maxTextWidth = pdfDoc.internal.pageSize.getWidth() - marginLeft - qrCodeSize - 20; // Ajustez l'espace disponible

              // Largeur totale de la page
              const positionYAfterTable = pdfDoc.autoTable.previous.finalY + 10;
              let currentY = positionYAfterTable;

              if (this.qrCodeUrl) {
                const xPositionQR = pdfDoc.internal.pageSize.getWidth() - qrCodeSize - 10; // Positionnez le code QR à droite
                const yPositionQR = currentY - 5; // Utilisez la même hauteur que la première ligne de texte

                pdfDoc.link(xPositionQR, yPositionQR, qrCodeSize, qrCodeSize, {
                  url: '/facture' + facture.reference, // Ajoutez ici votre lien
                  target: '_blank',
                });

                pdfDoc.addImage(this.qrCodeUrl, "JPEG", xPositionQR, yPositionQR, qrCodeSize, qrCodeSize);
              }

              // Parcourez chaque ligne du texte
              const textLines = pdfDoc.splitTextToSize(phraseAvecMontant, maxTextWidth);
              for (let i = 0; i < textLines.length; i++) {
                const line = textLines[i];

                // Calculez la hauteur de chaque ligne de texte
                const lineHeight = pdfDoc.getTextDimensions(line, { maxWidth: maxTextWidth }).h;

                // Ajoutez la ligne de texte justifié en gras
                pdfDoc.text(line, marginLeft, currentY, { maxWidth: maxTextWidth, align: "justify", fontStyle: "bold" });

                // Ajustez la position Y pour la prochaine ligne en fonction de la hauteur de la ligne de texte
                currentY += lineHeight;

                // Si ce n'est pas la dernière ligne, ajoutez le code QR sur la même ligne

              }

              if (this.facturesReference.length > 0) {

                const isPaid = this.facturesReference[0].paid == 1;
                const statusImage = isPaid ? payerState : nonPayerState;

                // Ajoutez l'image à gauche
                const imageWidth = 26; // Ajustez la largeur de l'image selon vos besoins
                const imageHeight = 20; // Ajustez la hauteur de l'image selon vos besoins
                const imageXPosition = marginLeft; // Position x à gauche
                const imageYPosition = currentY + 8; // Ajustez la position y selon vos besoins

                pdfDoc.addImage(statusImage, 'JPEG', imageXPosition, imageYPosition, imageWidth, imageHeight);

                currentY += Math.max(imageHeight, lineHeight); // Ajustez la position Y pour le contenu suivant en fonction de la hauteur de l'image ou du texte
              }


              // Ajoutez les signataires

              pdfDoc.setFont("helvetica", "normal");


              const signataires = this.signataires_data;
              // const signataires = ["Signataire 1", "Signataire 2", "Signataire 3", "Signataire  4"]; // Remplacez ces valeurs par vos signataires réels

              // Ajoutez les signataires
              const numberOfSignataires = signataires.length;

              // Ajustez la position verticale pour les noms des signataires
              // Ajustez la hauteur de la ligne en fonction de votre police
              const positionYSignataires = currentY + 15; // Ajustez la valeur selon vos besoins

              // Ajustez la largeur totale occupée par les noms des signataires
              const totalWidth = pdfDoc.internal.pageSize.getWidth() - 10; // Largeur totale de la page, ajustez selon vos besoins

              // Dans votre code pour ajouter les noms des signataires
              for (let i = 0; i < numberOfSignataires; i++) {

                const signataire = signataires[i];

                // Calculez la position horizontale en fonction du numéro de signataire
                const columnWidth = totalWidth / numberOfSignataires;
                let positionX;


                if (numberOfSignataires === 1) {
                  positionX = totalWidth; // Si un seul signataire, positionX est la largeur totale de la page
                } else if (numberOfSignataires === 2) {
                  // Pour deux signataires, le premier a une marge de 10 à gauche, et le deuxième à droite
                  positionX = i === 0 ? 10 : totalWidth;
                } else if (numberOfSignataires === 3) {
                  // Pour trois signataires, alignez le premier à gauche, le deuxième au centre et le troisième à droite
                  if (i === 0) {
                    positionX = 10; // Marge de 10 à gauche pour le premier
                  } else if (i === 1) {
                    // Centre du totalWidth en soustrayant la moitié de la largeur allouée pour chaque signataire
                    positionX = totalWidth / 2;
                  } else {
                    positionX = totalWidth; // Alignez le troisième à droite
                  }
                } else if (numberOfSignataires === 4) {
                  // Pour quatre signataires, divisez la page en quatre colonnes égales avec des marges
                  const columnWidth = (totalWidth - 20) / (numberOfSignataires - 1);
                  positionX = i * columnWidth + 10; // Ajouter la marge de 10 à gauche
                } else {
                  // Pour plus de quatre signataires, répartissez-les uniformément sur la page
                  const columnWidth = totalWidth / (numberOfSignataires - 1);
                  positionX = i * columnWidth;
                }



                // Ajoutez le texte du signataire avec la position calculée
                pdfDoc.text(positionX, positionYSignataires, signataire.titre, {
                  align:
                    numberOfSignataires === 1
                      ? 'right'
                      : numberOfSignataires === 2
                        ? i === 0
                          ? 'left'
                          : 'right'
                        : numberOfSignataires === 3
                          ? i === 0
                            ? 'left'
                            : i === 1
                              ? 'center'
                              : 'right'
                          : i === 0
                            ? 'left'
                            : i === 1
                              ? 'left' // Ajustez la position pour le deuxième signataire
                              : i === 2
                                ? 'right' // Ajustez la position pour le troisième signataire
                                : 'right',
                });

                pdfDoc.text(positionX, positionYSignataires + 30, signataire.name + ' ' + signataire.prenom, {
                  align:
                    numberOfSignataires === 1
                      ? 'right'
                      : numberOfSignataires === 2
                        ? i === 0
                          ? 'left'
                          : 'right'
                        : numberOfSignataires === 3
                          ? i === 0
                            ? 'left'
                            : i === 1
                              ? 'center'
                              : 'right'
                          : i === 0
                            ? 'left'
                            : i === 1
                              ? 'left' // Ajustez la position pour le deuxième signataire
                              : i === 2
                                ? 'right' // Ajustez la position pour le troisième signataire
                                : 'right',
                });


              }

            }


            // Ajoutez le texte du signataire avec la position calculée


            // Create a Blob from the PDF content
            const pdfBlob = pdfDoc.output("blob");

            // Create a URL for the Blob
            const pdfUrl = URL.createObjectURL(pdfBlob);

            // Open the PDF in a new tab
            window.open(pdfUrl, "_blank");
          }

        })
        .catch((error) => {
          console.error(error);
        });


    },


    clearSearch() {
      this.filter = '';
      this.getAllFactures();
    },

    getAllFactures() {
      this.indexSpinner = true;
      this.endDateDisabled = !this.startDate;

      if (!this.startDate) {
        // La date de début n'est pas définie, désactiver la date de fin
        this.endDateDisabled = true;
        this.endDate = '';  // ou ajustez à la valeur que vous préférez
        // return;
      }

      if (this.startDate && this.endDate && this.startDate > this.endDate) {
        this.$toast.error("La date de début doit être inférieure ou égale à la date de fin !", {
          position: "top-right",
          timeout: 3000,
          style: {
            background: "#ff0000", // Couleur de fond rouge pour l'erreur
            color: "#fff", // Couleur du texte
            fontWeight: "bold",
          },
        });
        return;
      }

      factureService.getAllFatures({
        start_date: this.startDate,
        end_date: this.endDate,
        status: this.statutFacture,
        q: this.filter
      }).then((res) => {
        this.indexSpinner = false;
        this.isBusy = false;
        this.factures = res.data.data;
        this.totalRows = this.factures.length;
      });
    },


    printModal() {
      // Ouvrez le modal
      $("#showDetail").modal("show");

      // Assurez-vous que la fenêtre de prévisualisation ne s'ouvre qu'une fois
      if (typeof this.printWindow === "undefined" || this.printWindow.closed) {
        // Sélectionnez l'élément que vous voulez imprimer (la partie spécifique avec l'ID "print-section")
        const printContent = document.getElementById("print-section");

        // Créez une fenêtre de prévisualisation pour l'impression
        this.printWindow = window.open("", "", "width=600,height=600");

        // Attendez un court délai pour que le modal soit entièrement affiché
        setTimeout(
          function () {
            // Insérez le contenu HTML de la page d'origine dans la fenêtre de prévisualisation
            this.printWindow.document.write("<html><head><title>Impression</title>");

            // Incluez les balises <link> pour les fichiers Bootstrap CDN
            this.printWindow.document.write(
              '<link rel="stylesheet" href="https://maxcdn.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css">'
            );
            this.printWindow.document.write(
              '<link rel="stylesheet" href="../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css">'
            );

            // Incluez une balise <link> pour votre fichier CSS externe
            this.printWindow.document.write(
              '<link rel="stylesheet" type="text/css" href="../../../../assets/scss/style.css">'
            );

            // Ajoutez des styles CSS personnalisés pour les en-têtes de tableau
            this.printWindow.document.write(
              "<style>.table th { background-color: rgb(213, 219, 218) !important; padding: 5px; }</style>"
            );

            // Ajoutez des styles CSS pour réduire les marges internes (padding) des cellules du tableau
            this.printWindow.document.write(
              "<style>.table th td { padding: 2px; }</style>"
            );

            this.printWindow.document.write("</head><body>");
            this.printWindow.document.write(printContent.innerHTML);
            this.printWindow.document.write("</body></html>");
            this.printWindow.document.close();

            // Attendez que le contenu soit chargé avant d'imprimer
            this.printWindow.onload = function () {
              this.printWindow.print();
              this.printWindow.close();
            }.bind(this);

            // Fermez le modal
            // $("#showDetail").modal("hide");
          }.bind(this),
          1000
        ); // Ajustez la durée en fonction de votre besoin
      }
    },


    generateQRCode(reference) {
      const base = location.origin;
      reference = this.reference;
      const invoiceDetailsUrl = `${base}/facture/details/${reference}`;

      QRCode.toDataURL(invoiceDetailsUrl, { errorCorrectionLevel: "L" }, (err, url) => {
        if (err) {
          console.error(err);
          return;
        }

        this.qrCodeUrl = url; //  genere le code QR
        console.log("this.qrCodeUrl");
        console.log(this.qrCodeUrl);
      });
    },

    calculerMontantTotal() {
      let montantTotal = 0;
      for (const factureDetail of this.factureDetails) {
        montantTotal += factureDetail.prix * factureDetail.quantite;
      }
      return montantTotal;
    },

    getNomActe(idActe) {
      const acte = this.acts.find((acte) => acte.id === idActe);
      return acte ? acte.name : "Autre";
    },

    getPatientTelephone() {
      const patient = this.patients.find((patient) => this.patientId === patient.id);
      return patient ? patient.telephone : "";
    },

    getPatientAdresse() {
      const patient = this.patients.find((patient) => this.patientId === patient.id);
      return patient ? patient.adresse : "";
    },

    // formatDate(date) {
    //   const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    //   return new Date(date).toLocaleDateString('fr-FR', options);
    // },

    formatDate(date) {
      const options = {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
      };

      const dateObj = new Date(date);

      // Extraire les parties nécessaires de la date et de l'heure
      const formattedDate = dateObj.toLocaleString("fr-FR", options);

      // Formater la chaîne résultante
      return formattedDate.replace(/\s(\d+):(\d+)$/, "  $1h $2");
    },

    formatNumber(value) {
      if (typeof value !== "number") {
        return value;
      }
      return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    },


    formatNumberDecimal(value) {

      if (typeof value !== "number") {
        return value;
      }
      // Utilisation de toFixed(2) pour formater le nombre avec deux chiffres après la virgule
      let formattedValue = value.toFixed(2);
      // Ajout d'un espace pour séparer les milliers
      formattedValue = formattedValue.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

      return formattedValue;
    },

    Unite(nombre) {
      let unite;
      switch (nombre) {
        case 0:
          unite = "zéro";
          break;
        case 1:
          unite = "un";
          break;
        case 2:
          unite = "deux";
          break;
        case 3:
          unite = "trois";
          break;
        case 4:
          unite = "quatre";
          break;
        case 5:
          unite = "cinq";
          break;
        case 6:
          unite = "six";
          break;
        case 7:
          unite = "sept";
          break;
        case 8:
          unite = "huit";
          break;
        case 9:
          unite = "neuf";
          break;
      }
      return unite;
    },

    Dizaine(nombre) {
      let dizaine;
      switch (nombre) {
        case 10:
          dizaine = "dix";
          break;
        case 11:
          dizaine = "onze";
          break;
        case 12:
          dizaine = "douze";
          break;
        case 13:
          dizaine = "treize";
          break;
        case 14:
          dizaine = "quatorze";
          break;
        case 15:
          dizaine = "quinze";
          break;
        case 16:
          dizaine = "seize";
          break;
        case 17:
          dizaine = "dix-sept";
          break;
        case 18:
          dizaine = "dix-huit";
          break;
        case 19:
          dizaine = "dix-neuf";
          break;
        case 20:
          dizaine = "vingt";
          break;
        case 30:
          dizaine = "trente";
          break;
        case 40:
          dizaine = "quarante";
          break;
        case 50:
          dizaine = "cinquante";
          break;
        case 60:
          dizaine = "soixante";
          break;
        case 70:
          dizaine = "soixante-dix";
          break;
        case 80:
          dizaine = "quatre-vingt";
          break;
        case 90:
          dizaine = "quatre-vingt-dix";
          break;
      }
      return dizaine;
    },

    NumberToLetter(nombre) {
      let i, j, n, quotient, reste, nb;
      let ch;
      let numberToLetter = "";

      if (nombre.toString().replace(/ /gi, "").length > 15)
        return "dépassement de capacité";
      if (isNaN(nombre.toString().replace(/ /gi, ""))) return "Nombre non valide";

      nb = parseFloat(nombre.toString().replace(/ /gi, ""));
      if (Math.ceil(nb) !== nb) return "Nombre avec virgule non géré.";

      n = nb.toString().length;
      switch (n) {
        case 1:
          numberToLetter = this.Unite(nb);
          break;
        case 2:
          if (nb > 19) {
            quotient = Math.floor(nb / 10);
            reste = nb % 10;
            if (nb < 71 || (nb > 79 && nb < 91)) {
              if (reste === 0) numberToLetter = this.Dizaine(quotient * 10);
              if (reste === 1)
                numberToLetter = this.Dizaine(quotient * 10) + "-et-" + this.Unite(reste);
              if (reste > 1)
                numberToLetter = this.Dizaine(quotient * 10) + "-" + this.Unite(reste);
            } else
              numberToLetter =
                this.Dizaine((quotient - 1) * 10) + "-" + this.Dizaine(10 + reste);
          } else numberToLetter = this.Dizaine(nb);
          break;
        case 3:
          quotient = Math.floor(nb / 100);
          reste = nb % 100;
          if (quotient === 1 && reste === 0) numberToLetter = "cent";
          if (quotient === 1 && reste !== 0)
            numberToLetter = "cent" + " " + this.NumberToLetter(reste);
          if (quotient > 1 && reste === 0)
            numberToLetter = this.Unite(quotient) + " cents";
          if (quotient > 1 && reste !== 0)
            numberToLetter = this.Unite(quotient) + " cent " + this.NumberToLetter(reste);
          break;
        case 4:
        case 5:
        case 6:
          quotient = Math.floor(nb / 1000);
          reste = nb - quotient * 1000;
          if (quotient === 1 && reste === 0) numberToLetter = "mille";
          if (quotient === 1 && reste !== 0)
            numberToLetter = "mille" + " " + this.NumberToLetter(reste);
          if (quotient > 1 && reste === 0)
            numberToLetter = this.NumberToLetter(quotient) + " mille";
          if (quotient > 1 && reste !== 0)
            numberToLetter =
              this.NumberToLetter(quotient) + " mille " + this.NumberToLetter(reste);
          break;
        case 7:
        case 8:
        case 9:
          quotient = Math.floor(nb / 1000000);
          reste = nb % 1000000;
          if (quotient === 1 && reste === 0) numberToLetter = "un million";
          if (quotient === 1 && reste !== 0)
            numberToLetter = "un million" + " " + this.NumberToLetter(reste);
          if (quotient > 1 && reste === 0)
            numberToLetter = this.NumberToLetter(quotient) + " millions";
          if (quotient > 1 && reste !== 0)
            numberToLetter =
              this.NumberToLetter(quotient) + " millions " + this.NumberToLetter(reste);
          break;
        case 10:
        case 11:
        case 12:
          quotient = Math.floor(nb / 1000000000);
          reste = nb - quotient * 1000000000;
          if (quotient === 1 && reste === 0) numberToLetter = "un milliard";
          if (quotient === 1 && reste !== 0)
            numberToLetter = "un milliard" + " " + this.NumberToLetter(reste);
          if (quotient > 1 && reste === 0)
            numberToLetter = this.NumberToLetter(quotient) + " milliards";
          if (quotient > 1 && reste !== 0)
            numberToLetter =
              this.NumberToLetter(quotient) + " milliards " + this.NumberToLetter(reste);
          break;
        case 13:
        case 14:
        case 15:
          quotient = Math.floor(nb / 1000000000000);
          reste = nb - quotient * 1000000000000;
          if (quotient === 1 && reste === 0) numberToLetter = "un billion";
          if (quotient === 1 && reste !== 0)
            numberToLetter = "un billion" + " " + this.NumberToLetter(reste);
          if (quotient > 1 && reste === 0)
            numberToLetter = this.NumberToLetter(quotient) + " billions";
          if (quotient > 1 && reste !== 0)
            numberToLetter =
              this.NumberToLetter(quotient) + " billions " + this.NumberToLetter(reste);
          break;
      }

      // Respect de l'accord de "quatre-vingt"
      if (
        numberToLetter.substr(
          numberToLetter.length - "quatre-vingt".length,
          "quatre-vingt".length
        ) === "quatre-vingt"
      ) {
        numberToLetter += "s";
      }

      return numberToLetter;
    },

    convertNumberToLetter(number) {
      let result = this.NumberToLetter(number);
      return result;
    },

    // printModal() {
    //   const modalContent = this.$refs.modalContent;
    //   const originalContents = document.body.innerHTML;

    //   // Temporairement remplacer le contenu de la page par le contenu du modal
    //   document.body.innerHTML = modalContent.innerHTML;

    //   // Imprimer le contenu
    //   window.print();

    //   // Restaurer le contenu original de la page
    //   document.body.innerHTML = originalContents;

    //   $("#exampleModal").modal("hide");
    // },

    // printModal() {
    //   const modalContent = this.$refs.modalContent;

    //   // Créez une nouvelle fenêtre d'impression
    //   const printWindow = window.open('', '', 'width=800,height=600');

    //   // Injectez les styles CSS d'impression dans la fenêtre d'impression
    //   const styles = '<style>@media print{}</style>';
    //   printWindow.document.write(styles);

    //   // Injectez le contenu de votre modal dans la fenêtre d'impression
    //   printWindow.document.write('<html><head><title>PDF Export</title></head><body>');
    //   printWindow.document.write(modalContent.innerHTML);
    //   printWindow.document.write('</body></html>');
    //   printWindow.document.close();

    //   // Sélectionnez l'imprimante "Microsoft Print to PDF" si nécessaire
    //   // (vous pouvez omettre cette étape si vous ne souhaitez pas spécifier l'imprimante par défaut)
    //   printWindow.addEventListener('load', () => {
    //     if (printWindow.document.execCommand) {
    //       printWindow.document.execCommand('print', false, 'Microsoft Print to PDF');
    //     }
    //   });
    // }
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

.custom-search-container {
  height: 38px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  border-radius: 6px;
  overflow: hidden;
}

.custom-input {
  border: 1px solid #ced4da !important;
  border-left: none !important;
  border-right: none !important;
}

.custom-input:focus {
  box-shadow: none !important;
  border-color: #011c61 !important;
}

.custom-btn {
  background-color: #011c61 !important;
  border: 1px solid #011c61 !important;
  padding: 0 15px !important;
  font-weight: 500;
  height: 100%;
}

.custom-btn:hover:not(:disabled) {
  background-color: #022a8f !important;
}

.input-group-text {
  background-color: #f8f9fa !important;
  border: 1px solid #ced4da !important;
  border-right: none !important;
}
</style>

