<template>
  <div class="p-2 rounded">

    <form @submit.prevent = "saveConsultation()">
      <b>Motif </b>
      <input 
        required 
        v-model="consultation.reason" 
        @input="validateReason"
        maxlength="100" 
        class="form-control form-control-sm"
      >
      <div v-if="errors.reason" class="error-message text-danger"> {{ errors.reason }} </div>
      <br>

      <b> Interrogatoires </b>
      <textarea class="form-control" v-model="consultation.complaint" maxlength="300" @input="validateClinicalField('complaint', 'Interrogatoires')"> </textarea>
      <div v-if="errors.complaint" class="error-message text-danger"> {{ errors.complaint }} </div>

      <br>

      <b> Résultats d'Examens  </b>
      <textarea class="form-control" v-model="consultation.exam" maxlength="300" @input="validateClinicalField('exam', 'Résultats d\'Examens')"> </textarea>
      <div v-if="errors.exam" class="error-message text-danger"> {{ errors.exam }} </div>

      <br>

      <b> Conclusions  </b>
      <textarea class="form-control" v-model="consultation.summary" maxlength="300" @input="validateClinicalField('summary', 'Conclusions')"> </textarea>
      <div v-if="errors.summary" class="error-message text-danger"> {{ errors.summary }} </div>

      <br>

      <b>Personnel  soignant </b>
      <select required v-model="consultation.operator" id="operator_select" class="form-control form-control-sm" v-if="employers.length > 0">
        <option value=""></option>
        <option v-for="employer in employers" :key="employer.uuid" :value="employer.uuid"> 
          {{ employer.last_name }} {{ employer.first_name }} 
        </option>
      </select>
      <div v-else class="form-control form-control-sm bg-light text-muted"> Chargement des soignants... </div>

      <br>

      <!-- <button class="btn btn-sm addbtn text-white "> <small> <i class="fa fa-file-pdf-o" aria-hidden="true"></i>   Fiche de consultation </small> </button>-->

      <button type="submit" class="btn btn-sm btn-secondary py-1 float-right"> <small>
        <div v-if="consultationSpinner" class="spinner-border spinner-border-sm text-white" style="font-size:11px" role="status">
          <span class="sr-only">Loading...</span>
        </div>

        <i class="fa fa-floppy-o" aria-hidden="true"></i></small></button>

      </form>

      <br>
    </div>
  </template>

  <script>

  import Axios from "@/_services/caller.services";
  import { employerService, LoginService } from "@/_services";

  import { useToast, POSITION } from "vue-toastification";


  export default {

  name: "Consultation",


  props : ["movment_id", "services_id"],
  data() {
    return {
      showform: false,
      consultationSpinner: false,
      employers: [],

      consultation : {
        complaint:"",
        exam:"",
        summary:"",
        observation:"",
        reason:"",
        operator:""
      },
      movment :{},
      name:"",
      errors: {
        reason: "",
        complaint: "",
        exam: "",
        summary: ""
      }
    };
  },

  async mounted() {
    try {
      console.log("Démarrage de l'initialisation de la consultation...");
      
      // Charger d'abord les employés pour avoir la table de correspondance ID/UUID
      const empRes = await employerService.getAllEmployers();
      console.log("Réponse brute des employés:", empRes.data);
      
      // Gérer différentes structures de réponse possibles pour les employés
      if (empRes.data && Array.isArray(empRes.data.data)) {
        this.employers = empRes.data.data;
      } else if (Array.isArray(empRes.data)) {
        this.employers = empRes.data;
      } else {
        console.error("Structure de réponse des employés inattendue:", empRes.data);
      }
      
      console.log("Nombre d'employés chargés:", this.employers.length);

      // Charger ensuite les données de consultation
      await this.getServiceMovemt();

      // Auto-sélection du médecin connecté si aucun n'est sélectionné
      const userRes = await LoginService.usercurrent();
      console.log("Utilisateur actuel:", userRes.data.data);
      const user = userRes.data.data;
      
      if (user && user.employer_uuid && (!this.consultation.operator || this.consultation.operator === "")) {
        this.$set(this.consultation, 'operator', user.employer_uuid);
        console.log("Auto-sélection de l'opérateur par défaut:", user.employer_uuid);
      }
    } catch (error) {
      console.error("Erreur lors de l'initialisation:", error);
    }
  },

  methods: {
    async getServiceMovemt() {
      try {
        const res = await Axios.get("/get-records?movments_id="+ this.movment_id + "&services_id="+this.services_id);
        console.log("Données reçues getServiceMovemt:", res.data.data);
        
        if (res.data.data && res.data.data.movments_id) {
          const data = res.data.data;
          
          // Conversion ID -> UUID pour l'opérateur
          if (data.operator) {
            const emp = this.employers.find(e => e.id == data.operator || e.uuid == data.operator);
            if (emp) {
              data.operator = emp.uuid;
              console.log("Opérateur mappé au chargement:", emp.uuid);
            } else {
              console.warn("Employé non trouvé pour l'opérateur:", data.operator);
            }
          }
          
          this.consultation = data;
        }
      } catch (error) {
        console.error("Erreur getServiceMovemt:", error);
      }
    },


    validateReason() {
      if (this.consultation.reason) {
        // Limiter à 100 caractères
        if (this.consultation.reason.length > 100) {
          this.consultation.reason = this.consultation.reason.substring(0, 100);
        }
        // Supprimer les caractères non autorisés
        this.consultation.reason = this.consultation.reason.replace(/[^a-zA-ZÀ-ÿ\s\-'’]/g, '');
        // Interdire plus de deux symboles identiques consécutifs
        this.consultation.reason = this.consultation.reason.replace(/([^\w\s])\1{2,}/g, '$1$1');

        if (this.consultation.reason.length > 0 && !/[a-zA-ZÀ-ÿ]/.test(this.consultation.reason)) {
          this.errors.reason = "Le motif doit contenir au moins une lettre.";
        } else {
          this.errors.reason = "";
        }
      } else {
        this.errors.reason = "";
      }
    },

    validateClinicalField(field, label) {
      let value = this.consultation[field];
      if (value) {
        // Limiter à 300 caractères
        if (value.length > 300) {
          value = value.substring(0, 300);
        }
        // Interdire plus de deux symboles identiques consécutifs
        value = value.replace(/([^\w\s])\1{2,}/g, '$1$1');
        // Interdire plus de six chiffres consécutifs
        value = value.replace(/\d{7,}/g, (match) => match.substring(0, 6));
        this.consultation[field] = value;

        const cleanValue = value.toString().trim();
        if (cleanValue !== "" && !/[a-zA-ZÀ-ÿ]/.test(cleanValue)) {
          this.errors[field] = `Le champ "${label}" doit contenir au moins une lettre.`;
        } else {
          this.errors[field] = "";
        }
      } else {
        this.errors[field] = "";
      }
    },


    saveConsultation() {
      // Validation : les champs cliniques ne doivent pas contenir uniquement des chiffres
      const clinicalFields = [
        { label: "Interrogatoires", value: this.consultation.complaint },
        { label: "Résultats d'Examens", value: this.consultation.exam },
        { label: "Conclusions", value: this.consultation.summary }
      ];

      for (const field of clinicalFields) {
        if (field.value) {
          const cleanValue = field.value.toString().trim();
          if (cleanValue !== "" && !/[a-zA-ZÀ-ÿ]/.test(cleanValue)) {
            this.$toast.error(`Le champ "${field.label}" doit contenir au moins une lettre.`, {
              position: POSITION.TOP_RIGHT,
              timeout: 5000
            });
            return;
          }
        }
      }

      this.validateReason();
      this.validateClinicalField('complaint', 'Interrogatoires');
      this.validateClinicalField('exam', 'Résultats d\'Examens');
      this.validateClinicalField('summary', 'Conclusions');

      if (this.errors.reason || this.errors.complaint || this.errors.exam || this.errors.summary) {
        this.$toast.error("Veuillez corriger les erreurs avant d'enregistrer.");
        return;
      }

      this.consultationSpinner = true;
      const currentOperator = this.consultation.operator;
      console.log("Envoi de la consultation avec opérateur:", currentOperator);

      Axios.post("/movments/records/consultation",{
        complaint : this.consultation.complaint,
        exam : this.consultation.exam,
        summary : this.consultation.summary,
        reason : this.consultation.reason,
        observation : this.consultation.observation,
        operator : this.consultation.operator,
        movments_id : this.movment_id,
        services_id : this.services_id
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      })
      .then(
        (res) => {
          console.log("Réponse brute reçue après enregistrement:", res.data);
          const savedData = res.data.data || res.data;
          this.consultationSpinner = false;
          
          if (savedData) {
            const operatorFromBackend = savedData.operator;
            console.log("Opérateur renvoyé par le serveur:", operatorFromBackend);
            
            // Mise à jour progressive pour préserver la réactivité
            Object.keys(savedData).forEach(key => {
              if (key !== 'operator') { // On gère l'opérateur séparément
                this.$set(this.consultation, key, savedData[key]);
              }
            });
            
            // Gestion spécifique et robuste de l'opérateur
            const emp = this.employers.find(e => e.id == operatorFromBackend || e.uuid == operatorFromBackend);
            if (emp) {
              this.$set(this.consultation, 'operator', emp.uuid);
              console.log("Opérateur restauré via table de correspondance:", emp.uuid);
            } else if (operatorFromBackend && operatorFromBackend !== "") {
              // Si c'est déjà un UUID ou une valeur valide, on le garde
              this.$set(this.consultation, 'operator', operatorFromBackend);
              console.log("Opérateur gardé tel quel (valeur directe):", operatorFromBackend);
            } else if (currentOperator) {
              // Fallback ultime sur la valeur avant sauvegarde
              this.$set(this.consultation, 'operator', currentOperator);
              console.log("Opérateur restauré via fallback (valeur avant sauvegarde):", currentOperator);
            }
          }

          this.$toast.success("Enregistrement bien effectué !", {
            position: POSITION.TOP_RIGHT,
            timeout: 6000,
            bodyStyle: {
              borderRadius: "10px",
              backgroundColor: "#f0f0f0",
              color: "#333",
              fontWeight: "bold",
            },
          });
        })
      .catch((error) => {
        console.error("Erreur saveConsultation:", error);
        this.consultationSpinner = false;
        this.$toast.error("Une erreur est survenue lors de l'enregistrement.");
      });
    },


  }


};




</script>


<style scoped>
.addbtn { padding:0px 5px; background-color:#011c61 }
</style>
