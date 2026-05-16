<template>

  <div class="bg-light pt-1 px-2 rounded">
    <div class="pb-2" >
      Mode de vie

      <div v-if="livstyleSpinner" class="spinner-border spinner-border-sm text-primary" style="font-size:11px" role="status">
        <span class="sr-only">Loading...</span>
      </div>

      <small class="float-right">
        <a @click="showlfform=true"  class="btn btn-sm btn-secondary rounded-pill addbtn" >  +  </a>
      </small>
    </div>


    <div v-if="showlfform" class="pt-2"  style="font-size:11px;">
      <form @submit.prevent = "saveLivestyles()" class="">

        <select class="form-control" v-model ="livestyle.name">
          <option value="">Choisissez *</option>
          <option value="Tabac">Tabac </option>
          <option value="Alcool"> Alcool</option>
          <option value="Cigarette"> Cigarette</option>
          <option value="Autre"> Autres addictions</option>
        </select>
        <div v-if="errors.name" class="error-message text-danger" style="font-size: 10px;"> {{ errors.name }} </div>
        <br>
        <textarea v-model ="livestyle.description" @input="validateDescription" class="form-control pt-2" maxlength="300" placeholder="Commentaire"> </textarea>
        <div v-if="errors.description" class="error-message text-danger" style="font-size: 10px;"> {{ errors.description }} </div>

        <div class="pt-2 text-right">
          <button type="submit" class="btn btn-sm btn-secondary p-1"> <small><i class="fa fa-floppy-o" aria-hidden="true"></i></small></button>

          <button @click="showlfform=false" type="button" class="btn btn-xs btn-danger p-1"> <small><i class="fa fa-ban" aria-hidden="true"></i></small></button>
        </div>

      </form>

    </div>

    <div>
     <ul>
      <li v-for="livestyle in livestyles" style="font-size:11px;">
        <div class="font-weight-bold"> {{ livestyle.name }}  <small class="float-right pt-1"><i @click="deleteLyfestyle(livestyle.id)" class="fa fa-trash" style="color:red" aria-hidden="true"></i> </small> </div>
        <div style="margin-top:-7px">
          {{ livestyle.description }}
        </div>
      </li>
    </ul>
  </div>

</div>

</template>

<script>

import Axios from "@/_services/caller.services";

export default {

  name: "Livestyle",
  props : ["movment_id", "services_id", "patients_id"],

  data() {
    return {
      showlfform: false,
      livstyleSpinner: false,
      livestyles: [],

      // movment :{},

      livestyle: {
       name:"",
       description:""
     },
     errors: {
       name: "",
       description: ""
     }

   };
 },

 mounted() {
  if (this.patients_id) {
    this.getlivestyles(this.patients_id);
  }
},

methods: {
/* Removed getMovemt to avoid duplicate requests
 getMovemt() {
  ...
},
*/


getlivestyles(patients_id) {
  this.livstyleSpinner=true;
  Axios.get("/livestyles?patients_id="+ patients_id)
  .then(
    (res) => {
      this.livestyles = res.data.data;
      this.livstyleSpinner=false;
      console.log(this.livestyles);
    })
  .catch((error) => {
    console.error(error);
  });
},

saveLivestyles() {
  this.errors.name = "";
  this.errors.description = "";

  if (!this.livestyle.name) this.errors.name = "Le type est obligatoire.";

  if (this.errors.name || this.errors.description) return;

  this.livstyleSpinner=true;

  Axios.post("/livestyles",{
    name : this.livestyle.name,
    description : this.livestyle.description,
    patients_id : this.patients_id,
    movments_id : this.movment_id,
  },
  {
    headers: {
      'Content-Type': 'application/json'
    }
  })
  .then(
    (res) => {
     this.newLivestyle = res.data.data;
     this.livestyles.push(this.newLivestyle)
     this.livstyleSpinner=false;
     this.name = "";
     this.description = "";
     this.showlfform = false;
     console.log(this.newLivestyle);
   })
  .catch((error) => {
    console.error(error);
  });

},

  deleteLyfestyle(id) {
    this.livstyleSpinner=true;
    Axios.post("/livestyles/delete",{
      id : id
    },
    {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    .then(
      (res) => {
        this.getlivestyles(this.patients_id);
        this.livstyleSpinner=false;
      })
    .catch((error) => {
      console.error(error);
    });
  },

  validateDescription() {
    if (this.livestyle.description) {
      if (this.livestyle.description.length > 300) this.livestyle.description = this.livestyle.description.substring(0, 300);
      this.livestyle.description = this.livestyle.description.replace(/([^\w\s])\1{2,}/g, '$1$1');
      this.livestyle.description = this.livestyle.description.replace(/\d{7,}/g, (match) => match.substring(0, 6));

      if (this.livestyle.description.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.livestyle.description)) {
        this.errors.description = "Le commentaire doit contenir au moins une lettre.";
      } else {
        this.errors.description = "";
      }
    }
  },
}

};



</script>


<style>
.addbtn { padding:0px 5px; }

</style>
