<template>
  <section class="container-scroller movments-out-page">
    <div class="row">
      <div class="col-lg-8 grid-margin">
        <h3
          v-once
          class="movments-out-title card-title text-white rounded p-2 p-sm-3 mb-2 mb-sm-3"
        >
          <div class="movments-form-title-main">
            <span class="movments-form-title-icon" aria-hidden="true">
              <i class="mdi mdi-logout"></i>
            </span>
            <div class="movments-form-title-text">
              <span class="movments-form-title-label">Sortie du patient</span>
              <span class="movments-form-title-subtitle">Enregistrez la date et le motif de sortie du séjour.</span>
            </div>
          </div>
        </h3>

      <div class="card movments-card-shell">
        <div class="card-body movments-card-body">

          <div v-if="updatedSpinner" class="spinner-border spinner-border-sm text-primary" style="font-size:11px" role="status">
        <span class="sr-only">Loading...</span>
      </div>

          <div v-if="showResumediv" class="p-5">
            <div class="movments-out-success p-3">Sortie du patient enregistrée !<br><br>
             <i>Arrivée le <b>{{ updatedMovment.human_arrival_date }}</b><br>
              Raison de la venue : <b>{{ updatedMovment.incoming_reason }}</b></i>
              <br><br>
              <i>Sortie ce <b>{{ updatedMovment.human_release_date }}</b><br>
                Note de la sortie : <b>{{ updatedMovment.outgoing_reason }}</b></i>
            </div>
            <div class="mx-auto text-center mt-3">
              <router-link to="/movments/list">
                <button type="button" class="btn btn-primary btn-sm">
                  Retour à la liste des venues
                </button>
              </router-link>
            </div>
          </div>

             <div v-if="showCreateform">
              <div class="movments-out-patient-info p-3 mb-3">
                <strong>Patient :</strong> <b>{{ movment.ipp }} – {{ movment.lastname }} {{ movment.firstname }}</b><br>
                <strong>Arrivé le :</strong> <b>{{ movment.human_arrival_date }}</b><br>
                <strong>Raison de la venue :</strong> <b>{{ movment.incoming_reason }}</b>
              </div>
              <form @submit.prevent="UpadeMovment()">
                <label><b>Note de sortie</b></label>
                <textarea required v-model="outgoing_reason" class="form-control" rows="3" placeholder="Motif ou remarque de sortie..."></textarea>
                <div class="mx-auto text-center pb-2 mt-3 movments-out-actions">
                  <button @click="$router.push('/movments/list')" type="button" class="btn btn-sm btn-outline-secondary mr-2">
                    Annuler
                  </button>
                  <button type="submit" class="btn btn-sm btn-primary">
                    Enregistrer la sortie
                  </button>
                </div>
              </form>
          </div>

        </div>


      </div>
    </div></div>

  </section>
</template>
<script>


import { useToast, POSITION } from "vue-toastification";
import Axios from "@/_services/caller.services";

export default {

  props : ["movment_id"],
  data() {
    return {
      outgoing_reason: "",
      movment: {},
      updatedMovment: {},
      formErrors :{},
      showCreateform : true,
      showResumediv : false,
      updatedSpinner : false,
    };
  },
  mounted() {
    this.fetchMovemt();
  },

  methods: {
   fetchMovemt() {
    Axios.get("/movments/"+ this.movment_id)
    .then(
      (res) => {
        this.movment = res.data.data;
        console.log(this.movment);
      })
    .catch((error) => {
      console.error(error);
    });
  },

  UpadeMovment() {
    this.updatedSpinner =true;
    Axios.post("/movments/updateOut",{
      movments_id : this.movment_id,
      outgoing_reason : this.outgoing_reason,
    },
    {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    .then(
      (res) => {
       this.updatedMovment = res.data.data;
       this.updatedSpinner = false;
       this.showCreateform = false;
       this.showResumediv = true;
       if (this.$toast) {
         this.$toast.success("Sortie enregistrée avec succès.", { position: POSITION.TOP_RIGHT, timeout: 3000 });
       }
       this.$router.push("/movments/list");
     })
    .catch((error) => {
      console.error(error);
    });

  },

  billing() {
    this.$router.push('/payement/create');
  },



  clearError(field) {
    this.formErrors[field] = "";
  },

}
};
</script>

<style scoped>
.movments-out-page {
  background: radial-gradient(circle at top left, #f0f9ff 0, #e0f2fe 25%, #f9fafb 60%, #f1f5f9 100%);
  min-height: 100vh;
  padding-top: 0.5rem;
}
.movments-out-title {
  background: linear-gradient(90deg, #011c61, #0ea5e9);
  border: none;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.75rem;
}
.movments-form-title-main { display: flex; align-items: center; gap: 0.75rem; }
.movments-form-title-icon {
  display: inline-flex; align-items: center; justify-content: center;
  width: 40px; height: 40px; border-radius: 999px;
  background: rgba(15, 23, 42, 0.15); font-size: 1.4rem;
}
.movments-form-title-text { display: flex; flex-direction: column; align-items: flex-start; }
.movments-form-title-label { font-weight: 600; letter-spacing: 0.02em; }
.movments-form-title-subtitle { font-size: 0.8rem; opacity: 0.9; }
.movments-card-shell {
  border: none; border-radius: 0.75rem;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}
.movments-card-body { padding-top: 1rem; padding-bottom: 1.5rem; }
.movments-out-success {
  background-color: rgba(1, 28, 97, 0.1);
  color: #011c61;
  border-radius: 0.5rem;
}
.movments-out-patient-info {
  background-color: #f8fafc;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
}
.movments-out-actions .btn-primary {
  background-color: #011c61;
  border-color: #011c61;
}
.movments-out-actions .btn-primary:hover {
  background-color: #022a8a;
  border-color: #022a8a;
}
</style>
