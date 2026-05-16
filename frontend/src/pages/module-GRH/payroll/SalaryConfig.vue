<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Configuration des Salaires
        </h3>

        <div class="card">
          <div class="card-body">
            <div class="d-flex justify-content-between mb-4">
              <h4 class="card-title">Barèmes salariaux</h4>
              <b-button variant="primary" size="sm" @click="openCreateModal" style="background-color: #011c61; border-color: #011c61;">
                Nouveau barème
              </b-button>
            </div>

            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr style="background-color: #f8fbff">
                    <th>Nom du poste / Catégorie</th>
                    <th>Salaire Base</th>
                    <th>Transp.</th>
                    <th>Logement</th>
                    <th>Autres</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in structures" :key="s.uuid">
                    <td class="font-weight-bold">{{ s.name }}</td>
                    <td>{{ formatMoney(s.base_salary) }}</td>
                    <td>{{ formatMoney(s.transport_allowance) }}</td>
                    <td>{{ formatMoney(s.housing_allowance) }}</td>
                    <td>{{ formatMoney(s.other_allowances) }}</td>
                    <td class="text-center">
                      <b-button variant="light" size="sm" @click="edit(s)" class="mr-2">
                        <i class="mdi mdi-pencil"></i>
                      </b-button>
                      <b-button variant="light" size="sm" class="text-danger" @click="remove(s.uuid)">
                        <i class="mdi mdi-delete"></i>
                      </b-button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <b-modal id="modal-salary-structure" :title="editMode ? 'Modifier le barème' : 'Ajouter un barème'" centered hide-footer>
      <b-form @submit.prevent="save">
        <b-form-group label="Nom du poste">
          <b-form-input v-model="form.name" required></b-form-input>
        </b-form-group>
        <b-row>
          <b-col md="6">
            <b-form-group label="Salaire de base">
              <b-form-input type="number" v-model="form.base_salary" required></b-form-input>
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Indemnité Transport">
              <b-form-input type="number" v-model="form.transport_allowance"></b-form-input>
            </b-form-group>
          </b-col>
        </b-row>
        <b-row>
          <b-col md="6">
            <b-form-group label="Indemnité Logement">
              <b-form-input type="number" v-model="form.housing_allowance"></b-form-input>
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Autres Primes">
              <b-form-input type="number" v-model="form.other_allowances"></b-form-input>
            </b-form-group>
          </b-col>
        </b-row>
        <div class="d-flex justify-content-end mt-3">
          <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-salary-structure')">Annuler</b-button>
          <b-button type="submit" variant="primary" style="background-color: #011c61; border-color: #011c61;">
            Enregistrer
          </b-button>
        </div>
      </b-form>
    </b-modal>
  </section>
</template>

<script>
import { salaryStructureService } from "@/_services";
import { useToast } from "vue-toastification";

export default {
  name: "SalaryConfig",
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      structures: [],
      editMode: false,
      form: {
        uuid: null,
        name: "",
        base_salary: 0,
        transport_allowance: 0,
        housing_allowance: 0,
        other_allowances: 0,
      }
    };
  },
  mounted() {
    this.load();
  },
  methods: {
    async load() {
      try {
        const res = await salaryStructureService.getAllStructures();
        this.structures = res.data.data || [];
      } catch (e) {
        this.toast.error("Erreur de chargement");
      }
    },
    openCreateModal() {
      this.editMode = false;
      this.resetForm();
      this.$bvModal.show('modal-salary-structure');
    },
    edit(s) {
      this.editMode = true;
      this.form = { ...s };
      this.$bvModal.show('modal-salary-structure');
    },
    async save() {
      try {
        if (this.editMode) {
          await salaryStructureService.updateStructure(this.form.uuid, this.form);
          this.toast.success("Barème mis à jour");
        } else {
          await salaryStructureService.addStructure(this.form);
          this.toast.success("Barème créé");
        }
        this.$bvModal.hide('modal-salary-structure');
        this.load();
      } catch (e) {
        this.toast.error("Erreur lors de l'enregistrement");
      }
    },
    async remove(uuid) {
      if (!confirm("Supprimer ce barème ?")) return;
      try {
        await salaryStructureService.deleteStructure(uuid);
        this.toast.success("Barème supprimé");
        this.load();
      } catch (e) {
        this.toast.error("Erreur suppression");
      }
    },
    resetForm() {
      this.form = {
        name: "",
        base_salary: 0,
        transport_allowance: 0,
        housing_allowance: 0,
        other_allowances: 0,
      };
    },
    formatMoney(v) {
      return new Intl.NumberFormat("fr-FR").format(v) + " F";
    }
  }
};
</script>
