<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Gestion de la Paie
        </h3>
        
        <div class="card mb-4">
          <div class="card-body">
            <div class="row align-items-center">
              <div class="col-md-8">
                <div class="d-flex">
                   <div class="mr-3">
                    <label class="small font-weight-bold">Période (Mois)</label>
                    <b-form-input type="month" v-model="filterPeriod" @change="load()" size="sm"></b-form-input>
                  </div>
                  <div class="flex-grow-1">
                    <label class="small font-weight-bold">Recherche</label>
                    <b-form-input v-model="q" @input="load()" placeholder="Nom de l'employé..." size="sm"></b-form-input>
                  </div>
                </div>
              </div>
              <div class="col-md-4 text-right pt-4">
                <b-button variant="primary" @click="openGenerateModal" style="background-color: #011c61; border-color: #011c61;">
                  <i class="mdi mdi-plus-circle mr-1"></i> Générer Paie
                </b-button>
                <b-button variant="outline-secondary" class="ml-2" @click="$router.push('/grh/salary-config')">
                  <i class="mdi mdi-settings mr-1"></i> Configuration
                </b-button>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="table-responsive" style="min-height: 250px">
              <div v-if="loading" class="skeleton-loader">
                <div class="skeleton-row" v-for="i in 5" :key="i"></div>
              </div>
              <table v-else class="table table-bordered table-hover">
                <thead>
                  <tr style="background-color: #011c61; color: white">
                    <th>#</th>
                    <th>Employé</th>
                    <th>Période</th>
                    <th>Salaire Base</th>
                    <th>Primes</th>
                    <th>Retenues</th>
                    <th>Net à Payer</th>
                    <th>Statut</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(p, i) in payslips" :key="p.uuid">
                    <td>{{ i + 1 }}</td>
                    <td class="font-weight-bold">
                      {{ p.employer ? p.employer.last_name + ' ' + p.employer.first_name : '-' }}
                    </td>
                    <td>{{ formatPeriod(p.period) }}</td>
                    <td>{{ formatMoney(p.base_salary) }}</td>
                    <td class="text-success">+ {{ formatMoney(p.total_allowances) }}</td>
                    <td class="text-danger">- {{ formatMoney(p.total_deductions) }}</td>
                    <td class="font-weight-bold">{{ formatMoney(p.net_salary) }}</td>
                    <td>
                      <b-badge :variant="statusVariant(p.status)">{{ labelStatus(p.status) }}</b-badge>
                    </td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-light dropdown-toggle" data-toggle="dropdown">
                          <i class="mdi mdi-dots-vertical"></i>
                        </button>
                        <div class="dropdown-menu shadow">
                          <a class="dropdown-item" @click="viewDetail(p.uuid)" style="cursor: pointer;">
                            <i class="mdi mdi-eye mr-2"></i> Voir Détails
                          </a>
                          <a v-if="p.status === 'draft'" class="dropdown-item text-success" @click="changeStatus(p.uuid, 'validated')" style="cursor: pointer;">
                            <i class="mdi mdi-check-circle mr-2"></i> Valider
                          </a>
                          <a v-if="p.status === 'validated'" class="dropdown-item text-primary" @click="changeStatus(p.uuid, 'paid')" style="cursor: pointer;">
                            <i class="mdi mdi-cash mr-2"></i> Marquer comme Payé
                          </a>
                          <div class="dropdown-divider"></div>
                          <a class="dropdown-item text-info" @click="downloadPdf(p.uuid)" style="cursor: pointer;">
                            <i class="mdi mdi-file-pdf mr-2"></i> PDF Bulletin
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="!loading && payslips.length === 0" class="text-center p-5">
                <i class="mdi mdi-information-outline mdi-36px text-muted"></i>
                <p class="text-muted mt-2">Aucun bulletin de paie trouvé pour cette sélection.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Generate -->
    <b-modal id="modal-generate-payroll" title="Générer la paie mensuelle" centered hide-footer>
      <div class="p-3">
        <p>Sélectionnez le mois pour lequel vous souhaitez générer les bulletins de paie pour tous les employés actifs.</p>
        <b-form-group label="Mois de paie">
          <b-form-input type="month" v-model="generatePeriod"></b-form-input>
        </b-form-group>
        <div class="d-flex justify-content-end mt-4">
          <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-generate-payroll')">Annuler</b-button>
          <b-button variant="primary" @click="handleGenerate" :disabled="generating" style="background-color: #011c61; border-color: #011c61;">
            <b-spinner small v-if="generating" class="mr-1"></b-spinner>
            Lancer la génération
          </b-button>
        </div>
      </div>
    </b-modal>
  </section>
</template>

<script>
import { payrollService } from "@/_services";
import { useToast } from "vue-toastification";

export default {
  name: "PayrollIndex",
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      loading: false,
      generating: false,
      q: "",
      filterPeriod: new Date().toISOString().substr(0, 7),
      generatePeriod: new Date().toISOString().substr(0, 7),
      payslips: [],
    };
  },
  mounted() {
    this.load();
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        const params = { period: this.filterPeriod, q: this.q };
        const res = await payrollService.getAllPayslips(params);
        this.payslips = res.data.data || [];
      } catch (e) {
        this.toast.error("Erreur lors du chargement de la paie");
      } finally {
        this.loading = false;
      }
    },
    openGenerateModal() {
      this.$bvModal.show('modal-generate-payroll');
    },
    async handleGenerate() {
      if (!this.generatePeriod) return;
      this.generating = true;
      try {
        const res = await payrollService.generatePayroll(this.generatePeriod);
        this.toast.success(res.data.message);
        this.$bvModal.hide('modal-generate-payroll');
        this.filterPeriod = this.generatePeriod;
        this.load();
      } catch (e) {
        this.toast.error(e.response?.data?.message || "Erreur de génération");
      } finally {
        this.generating = false;
      }
    },
    async changeStatus(uuid, status) {
      try {
        await payrollService.updatePayslipStatus(uuid, { status });
        this.toast.success("Statut mis à jour");
        this.load();
      } catch (e) {
        this.toast.error("Erreur lors de la mise à jour");
      }
    },
    formatPeriod(p) {
      if (!p) return "-";
      const [year, month] = p.split("-");
      const date = new Date(year, month - 1);
      return date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    },
    formatMoney(v) {
      return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF" }).format(v);
    },
    statusVariant(s) {
      if (s === 'paid') return 'success';
      if (s === 'validated') return 'info';
      return 'secondary';
    },
    labelStatus(s) {
      const map = { draft: 'Brouillon', validated: 'Validé', paid: 'Payé' };
      return map[s] || s;
    },
    downloadPdf(uuid) {
      const url = `http://localhost:8000/api/v1/payroll/${uuid}/pdf`; // Placeholder
      window.open(url, "_blank");
    },
    viewDetail(uuid) {
      // Logic for detail view
    }
  }
};
</script>

<style scoped>
.skeleton-loader { display: flex; flex-direction: column; gap: 10px; }
.skeleton-row { height: 40px; background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); background-size: 200% 100%; animation: loading 1.5s infinite; border-radius: 4px; }
@keyframes loading { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
</style>
