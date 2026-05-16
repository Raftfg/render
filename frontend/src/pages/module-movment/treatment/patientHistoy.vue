<template>

  <div class="bg-light pt-1 px-2 rounded">
    <div class="pb-2" >
      Antécédents

      <div v-if="historySpinner" class="spinner-border spinner-border-sm text-primary" style="font-size:11px" role="status">
        <span class="sr-only">Loading...</span>
      </div>

      <small class="float-right">
        <a @click="showform=true"  class="btn btn-sm btn-secondary rounded-pill addbtn" >  +  </a>
      </small>
    </div>


    <div v-if="showform" class="pt-2"  style="font-size:11px;">
      <form @submit.prevent = "saveAntecedent()" class="">

        <input v-model ="name" @input="validateName" type="text" class="form-control form-control-sm" maxlength="100" placeholder="Titre *">
        <div v-if="errors.name" class="error-message text-danger" style="font-size: 10px;"> {{ errors.name }} </div>
        <br>
        <textarea v-model ="description" @input="validateDescription" class="form-control pt-2" maxlength="300" placeholder="Description"> </textarea>
        <div v-if="errors.description" class="error-message text-danger" style="font-size: 10px;"> {{ errors.description }} </div>
        <br>
        <select class="form-control" v-model="type">
          <option value="">Choisissez le type *</option>
          <option value="Familial">Familial </option>
          <option value="Personnel"> Personnel</option>
        </select>
        <div v-if="errors.type" class="error-message text-danger" style="font-size: 10px;"> {{ errors.type }} </div>

        <div class="pt-2 text-right">
          <button type="submit" class="btn btn-sm btn-secondary p-1"> <small><i class="fa fa-floppy-o" aria-hidden="true"></i></small></button>
          <button @click="showform=false" type="button" class="btn btn-xs btn-danger p-1"> <small><i class="fa fa-ban" aria-hidden="true"></i></small></button></td>
        </div>
      </form>
      <br>
    </div>

    <div>

     <ul>
      <li v-for="historie in histories" style="font-size:11px;">
        <div class="font-weight-bold"> {{ historie.name }}  <small class="float-right pt-1"><i @click="deleteHistory(historie.id)" class="fa fa-trash" style="color:red" aria-hidden="true"></i> </small> </div>
        <div style="margin-top:-7px">
          {{ historie.type }}
        </div>
      </li>
    </ul>
  </div>

</div>


</div>

</template>

<script>

import Axios from "@/_services/caller.services";

export default {

  name: "patientHistoy",
  props : ["movment_id", "services_id", "patients_id"],
  data() {
    return {
      showform: false,
      historySpinner: false,
      histories: [],
      description:"",
      type:"",
      // movment :{}, removed to use props
      name:"",
      errors: {
        name: "",
        description: "",
        type: ""
      }
    };
  },

  mounted() {
    if (this.patients_id) {
      this.getHistories(this.patients_id);
    }
  },


  methods: {
/* Removed getMovemt to avoid duplicate requests
   getMovemt() {
    ...
  },
*/

    getHistories(patients_id) {
      this.historySpinner=true;
      Axios.get("/antecedents?patients_id="+ patients_id)
      .then(
        (res) => {
          this.histories = res.data.data;
          this.historySpinner=false;
          console.log(this.histories);
        })
      .catch((error) => {
        console.error(error);
      });
    },

    saveAntecedent() {
      this.errors.name = "";
      this.errors.description = "";
      this.errors.type = "";

      if (!this.name) this.errors.name = "Le titre est obligatoire.";
      if (!this.type) this.errors.type = "Le type est obligatoire.";

      if (this.errors.name || this.errors.description || this.errors.type) return;

      this.historySpinner=true;
      Axios.post("/antecedents",{
        name : this.name,
        type : this.type,
        patients_id : this.patients_id,
        description : this.description,
        movments_id : this.movment_id,
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      })
      .then(
        (res) => {
         this.newHistory = res.data.data;
         this.histories.push(this.newHistory)
          this.historySpinner=false;
         this.name = "";
         this.description = "";
         this.type = "";
         this.showform = false;
         console.log(this.newHistory);
       })
      .catch((error) => {
        console.error(error);
      });

    },

    validateName() {
      if (this.name) {
        if (this.name.length > 100) this.name = this.name.substring(0, 100);
        this.name = this.name.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        this.name = this.name.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.name.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.name)) {
          this.errors.name = "Le titre doit contenir au moins une lettre.";
        } else {
          this.errors.name = "";
        }
      }
    },

    validateDescription() {
      if (this.description) {
        if (this.description.length > 300) this.description = this.description.substring(0, 300);
        this.description = this.description.replace(/([^\w\s])\1{2,}/g, '$1$1');
        this.description = this.description.replace(/\d{7,}/g, (match) => match.substring(0, 6));

        if (this.description.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.description)) {
          this.errors.description = "La description doit contenir au moins une lettre.";
        } else {
          this.errors.description = "";
        }
      }
    },


     deleteHistory(id) {
       this.historySpinner=true;
      Axios.post("/antecedents/delete",{
        id : id
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      })
      .then(
        (res) => {
          this.getHistories(this.patients_id);
          this.historySpinner=false;
       })
      .catch((error) => {
        console.error(error);
      });
    },
  }

};



</script>


<style>
.addbtn { padding:0px 5px; }

</style>
