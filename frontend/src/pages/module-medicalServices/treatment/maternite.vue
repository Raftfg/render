<template>
  <div class=" pt-1  rounded">
    <div class="card">
      <h3 class="card-title text-white rounded p-2 mb-2 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        Traitement Maternité
      </h3>
      <div class="card-body" >
        <form @submit.prevent = "savematernite()">
          <b>Motif * </b>
          <input v-model="maternite.reason" @input="validateReason" maxlength="100" class="form-control form-control-sm" placeholder="Saisissez le motif...">
          <div v-if="errors.reason" class="error-message text-danger" style="font-size: 10px;"> {{ errors.reason }} </div>
          <br>

          <b> Plaintes * </b>
          <textarea class="form-control" v-model="maternite.complaint" @input="validateClinicalField('complaint')" maxlength="300" placeholder="Plaintes du patient..."></textarea>
          <div v-if="errors.complaint" class="error-message text-danger" style="font-size: 10px;"> {{ errors.complaint }} </div>
          <br>

          <b> Soins administrés *  </b>
          <textarea class="form-control" v-model="maternite.actions" @input="validateClinicalField('actions')" maxlength="300" placeholder="Soins effectués..."></textarea>
          <div v-if="errors.actions" class="error-message text-danger" style="font-size: 10px;"> {{ errors.actions }} </div>
          <br>

          <b> Traitement complémentaire  </b>
          <textarea class="form-control" v-model="maternite.observation" @input="validateClinicalField('observation')" maxlength="300" placeholder="Traitements supplémentaires..."></textarea>
          <div v-if="errors.observation" class="error-message text-danger" style="font-size: 10px;"> {{ errors.observation }} </div>
          <br>

          <b> Conclusions *  </b>
          <textarea class="form-control" v-model="maternite.summary" @input="validateClinicalField('summary')" maxlength="300" placeholder="Conclusions médicales..."></textarea>
          <div v-if="errors.summary" class="error-message text-danger" style="font-size: 10px;"> {{ errors.summary }} </div>
          <br>

          <b>Personnel soignant * </b>
          <select class="form-control" id="" v-model="operator">
            <option value="">Choisissez le personnel *</option>
            <option v-for="employer in employers" :value="employer.uuid" > {{ employer.last_name }} {{ employer.first_name }} </option>
          </select>
          <div v-if="errors.operator" class="error-message text-danger" style="font-size: 10px;"> {{ errors.operator }} </div>
          <br>


        <!-- <button class="btn btn-sm addbtn text-white "> <small> <i class="fa fa-file-pdf-o" aria-hidden="true"></i>   Fiche de soins </small> </button>-->

        <button type="submit" class="btn btn-sm btn-secondary py-1 float-right"> <small>
          <div v-if="materniteSpinner" class="spinner-border spinner-border-sm text-white" style="font-size:11px" role="status">
            <span class="sr-only">Loading...</span>
          </div>

          <i class="fa fa-floppy-o" aria-hidden="true"></i> Enregistrer</small></button>

        </form>
      </div>
    </div>

  </div>
</template>
<script>

import Axios from "@/_services/caller.services";
import { useToast, POSITION } from "vue-toastification";
import { medicalServices_services } from "@/_services/medicalServices_services";
import { employerService } from "@/_services";

export default {

  name: "Maternite",

  props : ["movment_id", "services_id"],

  data() {
    return {
      showform: false,
      materniteSpinner: false,
      employers: [],
      operator:"",
      own_movment_id:  this.movment_id,
      own_services_id:  this.services_id,

      maternite: {
        services_id: this.own_services_id,
        movments_id: this.own_movment_id,
        reason:"",
        complaint:"",
        actions:"",
        observation:"",
        summary:"",
      },
      errors: {
        reason: "",
        complaint: "",
        actions: "",
        observation: "",
        summary: "",
        operator: ""
      }

    };
  },

  mounted() {
    employerService.getAllEmployers().then((res) => {
      this.employers = res.data.data;
    });

 this.getServiceMovemt();
  },

  methods: {

    getServiceMovemt() {
      const params = {
      "movments_id" : this.own_movment_id,
      "services_id" : this.own_services_id
    };

     medicalServices_services.getMaterniteRecord(params)
      .then(
        (res) => {
          this.maternite = res.data.data;
          console.log(this.maternite);

        })
      .catch((error) => {
        console.error(error);
      });
    },


    savematernite(){
      this.errors.reason = "";
      this.errors.complaint = "";
      this.errors.actions = "";
      this.errors.summary = "";
      this.errors.operator = "";

      if (!this.maternite.reason) this.errors.reason = "Le motif est obligatoire.";
      if (!this.maternite.complaint) this.errors.complaint = "Les plaintes sont obligatoires.";
      if (!this.maternite.actions) this.errors.actions = "Les soins administrés sont obligatoires.";
      if (!this.maternite.summary) this.errors.summary = "Les conclusions sont obligatoires.";
      if (!this.operator) this.errors.operator = "Le personnel soignant est obligatoire.";

      if (this.errors.reason || this.errors.complaint || this.errors.actions || this.errors.summary || this.errors.operator) {
        return;
      }

      this.materniteSpinner = true;

     const params = {
      "reason" : this.maternite.reason,
      "complaint": this.maternite.complaint,
      "actions" :this.maternite.actions,
      "observation" : this.maternite.observation,
      "parent": this.maternite.parent,
      "summary" : this.maternite.summary,
      "operator" : this.operator,
      "movments_id" : this.own_movment_id,
      "services_id" : this.own_services_id
    };



    medicalServices_services.addMaterniteRecords(params)
    .then(
      (res) => {
        this.maternite = res.data.data;
        this.operator =  this.maternite.operator;
        this.materniteSpinner =  false;

        this.$toast.success("Enregitrement bien effectué !", {
          position: POSITION.TOP_RIGHT,
          timeout: 6000,
          bodyStyle: {
            borderRadius: "10px",
            backgroundColor: "#f0f0f0",
            color: "#333",
            fontWeight: "bold",
          },
        });

        console.log(this.maternite);
      })
    .catch((error) => {
      console.error(error);
    });

  },

    validateReason() {
      if (this.maternite.reason) {
        if (this.maternite.reason.length > 100) this.maternite.reason = this.maternite.reason.substring(0, 100);
        this.maternite.reason = this.maternite.reason.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        this.maternite.reason = this.maternite.reason.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.maternite.reason.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.maternite.reason)) {
          this.errors.reason = "Le motif doit contenir au moins une lettre.";
        } else {
          this.errors.reason = "";
        }
      }
    },

    validateClinicalField(field) {
      if (this.maternite[field]) {
        let val = this.maternite[field];
        if (val.length > 300) val = val.substring(0, 300);
        val = val.replace(/([^\w\s])\1{2,}/g, '$1$1');
        val = val.replace(/\d{7,}/g, (match) => match.substring(0, 6));

        if (val.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(val)) {
          this.errors[field] = "Ce champ doit contenir au moins une lettre.";
        } else {
          this.errors[field] = "";
        }
        this.maternite[field] = val;
      }
    },
},
};




</script>


<style>
.addbtn { padding:0px 5px; }

</style>
