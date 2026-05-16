<template>
  <div class="bg-light pt-1 px-2 rounded">
    <div class="pb-2" >
      Allergies

      <div v-if="allergiesSpinner" class="spinner-border spinner-border-sm text-primary" style="font-size:11px" role="status">
        <span class="sr-only">Loading...</span>
      </div>

      <small class="float-right">
        <a @click="showform=true"  class="btn btn-sm btn-secondary rounded-pill addbtn" >  +  </a>
      </small>
    </div>


    <div  v-if="showform" class="pt-2"  style="font-size:11px;">
      <form @submit.prevent = "saveAllergies()" class="">

        <input v-model ="name" @input="validateName" type="text" class="form-control form-control-sm" maxlength="100" placeholder="Titre *">
        <div v-if="errors.name" class="error-message text-danger" style="font-size: 10px;"> {{ errors.name }} </div>
        <br>
        <textarea v-model ="description" @input="validateDescription" class="form-control pt-2" maxlength="300" placeholder="Commentaire"> </textarea>
        <div v-if="errors.description" class="error-message text-danger" style="font-size: 10px;"> {{ errors.description }} </div>

        <div class="pt-2 text-right">
          <button type="submit" class="btn btn-sm btn-secondary p-1"> <small><i class="fa fa-floppy-o" aria-hidden="true"></i></small></button>

          <button @click="showform=false" type="button" class="btn btn-xs btn-danger p-1"> <small><i class="fa fa-ban" aria-hidden="true"></i></small></button></td>
        </div>
      </form>
    </div>

    <div>

     <ul>
      <li v-for="allergie in allergies" style="font-size:11px;">
        <div class="font-weight-bold"> {{ allergie.name }}  <small class="float-right pt-1"><i @click="deleteAllergie(allergie.id)" class="fa fa-trash" style="color:red" aria-hidden="true"></i> </small>
         </div>
        <div style="margin-top:-7px">
          {{ allergie.description }}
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

  name: "Allergie",

  props : ["movment_id", "services_id", "patients_id"],
  data() {
    return {
      showform: false,
      allergiesSpinner: false,
      allergies: [],
      description:"",
      // movment :{},
      name:"",
      errors: {
        name: "",
        description: ""
      }
    };
  },

  mounted() {
    if (this.patients_id) {
      this.getAllergies(this.patients_id);
    }
  },

  methods: {
/* Removed getMovemt to avoid duplicate requests
   getMovemt() {
    ...
  },
*/



  getAllergies(patients_id) {
    this.allergiesSpinner = true;
    Axios.get("/allergies?patients_id="+ patients_id)
    .then(
      (res) => {
        this.allergies = res.data.data;
         this.allergiesSpinner = false;
        console.log(this.allergies);
      })
    .catch((error) => {
      console.error(error);
    });
  },

  saveAllergies() {
    this.errors.name = "";
    this.errors.description = "";

    if (!this.name) this.errors.name = "Le titre est obligatoire.";

    if (this.errors.name || this.errors.description) return;

    this.allergiesSpinner = true;
    Axios.post("/allergies",{
      name : this.name,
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
       this.newAllergie = res.data.data;
       this.allergies.push(this.newAllergie)
       this.name = "";
       this.description = "";
       this.showform = false;
       this.allergiesSpinner = false;
       console.log(this.newAllergie);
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
        this.errors.description = "Le commentaire doit contenir au moins une lettre.";
      } else {
        this.errors.description = "";
      }
    }
  },

  deleteAllergie(id) {
    this.allergiesSpinner = true;
    Axios.post("/allergies/delete",{
      id : id
    },
    {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    .then(
      (res) => {
        this.getAllergies(this.patients_id);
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
