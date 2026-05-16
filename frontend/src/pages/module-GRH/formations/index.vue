<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-lg-12 grid-margin">
        <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
          Formations
        </h3>
        <div class="card">
          <div class="card-body">
            <div class="input-group input-group-sm mb-3 w-100">
              <router-link to="/grh/formations/create">
                <button
                  class="btn btn-primary mr-2"
                  style="background-color: #011c61 !important; border-color: #011c61 !important; color: white !important;"
                  type="button"
                >
                  Nouvelle formation
                </button>
              </router-link>
              &nbsp;&nbsp;
              <input
                @input="load()"
                type="text"
                v-model="q"
                class="form-control rounded-pill py-3"
                placeholder="Rechercher une formation ..."
                aria-label=""
              />
            </div>

            <div class="table-responsive" style="min-height: 200px">
              <div v-if="loading" class="skeleton-loader">
                <div class="skeleton-row" v-for="i in 5" :key="i"></div>
              </div>
              <table
                v-else
                id="order-listing"
                ref="myTable"
                class="table table-bordered table-hover"
              >
                <thead>
                  <tr style="background-color: #011c61; color: white">
                    <th>#</th>
                    <th>Titre</th>
                    <th>Période</th>
                    <th>Lieu</th>
                    <th>Document</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(f, i) in formations" :key="f.uuid">
                    <td>{{ i + 1 }}</td>
                    <td style="font-weight: bold">{{ f.title }}</td>
                    <td>
                      {{ formatDate(f.start_date) }} -
                      {{ formatDate(f.end_date) }}
                    </td>
                    <td>{{ f.place }}</td>
                    <td>
                      <a
                        v-if="f.document_link"
                        :href="formatDocumentUrl(f.document_link)"
                        target="_blank"
                        rel="noopener"
                        class="btn btn-outline-primary btn-sm"
                        >Voir <i class="mdi mdi-open-in-new ml-1"></i></a
                      >
                      <span v-else class="text-muted small">Aucun</span>
                    </td>
                    <td class="text-center">
                      <div class="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          style="padding: 0px 10px"
                          class="btn btn-light dropdown-toggle"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="false"
                        >
                          &nbsp;
                          <i class="fa fa-tasks" aria-hidden="true"></i> &nbsp;
                        </button>
                        <div class="dropdown-menu action-button-div" style="box-shadow: 0 4px 6px rgb(0 0 0 / 30%)">
                           <a @click="edit(f.uuid)" class="dropdown-item" style="cursor: pointer;">
                            <i class="fa fa-pencil-square-o" aria-hidden="true"></i>Modifier
                          </a>
                          <hr class="m-1" />
                          <a @click="supprimer(f.uuid, i)" class="dropdown-item text-danger" style="cursor: pointer;">
                            <i class="mdi mdi-delete menu-icon"></i>Supprimer
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="!loading && formations.length === 0" class="text-center p-4">
                <p class="text-muted">Aucune formation trouvée.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import $ from "jquery";
import "datatables.net-bs4";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.min.js";
import { formationService } from "@/_services";
import { useToast } from "vue-toastification";

export default {
  name: "FormationsIndex",
  setup() {
    const toast = useToast();
    return { toast };
  },
  data() {
    return {
      loading: false,
      q: "",
      formations: [],
      table: null,
    };
  },
  mounted() {
    this.load();
  },
  activated() {
    this.load();
  },
  watch: {
    $route(to, from) {
      const isListRoute = to.name === "grh.formations" || to.path === "/grh/formations";
      const cameFromOther = from && from.name && from.name !== "grh.formations";
      if (isListRoute && cameFromOther) {
        this.load();
      }
    },
  },
  methods: {
    async load(extraParams = {}) {
      if (
        this.$refs.myTable &&
        $.fn.DataTable &&
        $.fn.DataTable.isDataTable(this.$refs.myTable)
      ) {
        $(this.$refs.myTable).DataTable().destroy();
        this.table = null;
      }
      this.loading = true;
      try {
        const params = { _: Date.now(), ...extraParams };
        if (this.q) params.q = this.q;
        const res = await formationService.getAllFormations(params);
        this.formations = res && res.data && res.data.data ? res.data.data : [];
        
        this.$nextTick(() => {
          if (this.$refs.myTable && $.fn.DataTable && !$.fn.DataTable.isDataTable(this.$refs.myTable)) {
            this.table = $(this.$refs.myTable).DataTable({
              pageLength: 10,
              language: {
                search: "Filtrer :",
                lengthMenu: "Afficher _MENU_ éléments",
                info: "Affichage de _START_ à _END_ sur _TOTAL_ éléments",
                paginate: {
                  first: "Premier",
                  last: "Dernier",
                  next: "Suivant",
                  previous: "Précédent"
                }
              }
            });
          }
        });
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur chargement formations");
      } finally {
        this.loading = false;
      }
    },
    formatDate(d) {
      if (!d) return "-";
      return new Date(d).toLocaleDateString("fr-FR");
    },
    formatDocumentUrl(url) {
      if (!url) return "#";
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
      }
      return (
        "http://localhost:8000/" +
        (url.startsWith("/") ? url.substring(1) : url)
      );
    },
    edit(uuid) {
      this.$router.push("/grh/formations/update/" + uuid);
    },
    async supprimer(uuid, index) {
      if (!confirm("Voulez-vous vraiment supprimer cette formation ?")) return;
      try {
        await formationService.deleteFormation(uuid);
        this.formations.splice(index, 1);
        this.toast.success("Formation supprimée avec succès");
        await this.load();
      } catch (e) {
        console.error(e);
        this.toast.error("Erreur lors de la suppression");
      }
    },
  },
};
</script>

<style scoped>
/* Skeleton Loader Styles */
.skeleton-loader {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
}

.skeleton-row {
  height: 40px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.btn-outline-primary {
  color: #011c61;
  border-color: #011c61;
}

.btn-outline-primary:hover {
  background-color: #011c61;
  color: white;
}
</style>
