<template>
  <section class="container-scroller user-page">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card shadow-sm border-0">
          <div class="card-body">
            <div class="user-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3">
              <div>
                <h3 class="user-title mb-1">Nouvel utilisateur</h3>
                <p class="user-subtitle mb-0 text-muted">
                  Créez un compte avec les bonnes informations et le rôle adapté.
                </p>
              </div>
              <div class="mt-3 mt-md-0 text-md-right">
                <button type="button" class="btn btn-light btn-sm" @click="cancel">
                  <i class="mdi mdi-arrow-left"></i> Retour à la liste
                </button>
              </div>
            </div>

            <form @submit.prevent="addUser" class="forms-sample">
              <fieldset>
                <legend class="section-title">Informations personnelles</legend>
                <div class="row">
                  <div class="col-md-4">
                    <div class="form-group">
                      <label for="name">Nom <span style="color: red">*</span></label>
                      <input type="text" v-model="user.name" class="form-control" id="name" placeholder="Nom"
                        @input="clearError('name')" />
                      <small class="text-danger" v-if="nameError">{{
                        nameError
                      }}</small>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label for="prenom">Prénom(s) <span style="color: red">*</span></label>
                      <input type="text" v-model="user.prenom" class="form-control" id="prenom" placeholder="Prénom"
                        @input="clearError('prenom')" />
                      <small class="text-danger" v-if="prenomError">{{
                        prenomError
                      }}</small>
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label for="email">Email <span style="color: red">*</span></label>
                      <input type="email" v-model="user.email" class="form-control" id="email"
                        placeholder="xyz@example.com" @input="clearError('email')" />
                      <small class="text-danger" v-if="emailError">{{
                        emailError
                      }}</small>

                      <div v-if="isEmailTaken" class="text-danger">
                        Cet e-mail est déjà utilisé. Veuillez saisir un autre e-mail.
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-4">
                    <div class="form-group">
                      <label for="telephone">Téléphone</label>
                      <input type="text" v-model="user.telephone" maxlength="10" class="form-control" id="telephone"
                        placeholder="01XXXXXXXX" @input="clearError('telephone')" />

                      <!-- <small class="text-danger" v-if="telephoneError">{{
                        telephoneError
                      }}</small> -->
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label for="adresse">Adresse </label>
                      <input type="text" v-model="user.adresse" class="form-control" id="adresse"
                        placeholder="Cotonou Sainte Rita C/574 M/DeGaules" />

                      <!-- <small class="text-danger" v-if="adresseError">{{
                        adresseError
                      }}</small> -->
                    </div>
                  </div>
                  <div class="col-md-4">
                    <div class="form-group">
                      <label for="idcentre">Sexe <span style="color: red">*</span></label>
                      <select id="idcentre" v-model="user.sexe" class="form-control" @input="clearError('sexe')">
                        <option value="">Sélectionnez votre sexe</option>
                        <option value="Masculin">Masculin</option>
                        <option value="Féminin">Féminin</option>
                      </select>
                      <small class="text-danger" v-if="sexeError">{{
                        sexeError
                      }}</small>
                    </div>
                  </div>

                </div>
                <div class="row mt-2">
                  <div class="col-md-6">
                    <div class="form-group">
                      <label for="role">Rôle <span style="color: red">*</span></label>
                      <select v-model="role_id" class="form-control" @input="clearError('role_id')">
                        <option value="">Sélectionnez un rôle</option>
                        <option v-for="role in roles" :key="role.uuid" :value="role.uuid">{{ role.name }}</option>
                      </select>
                      <small class="text-danger" v-if="role_idError">{{
                        role_idError
                      }}</small>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="form-group">
                      <label for="password">Mot de passe <span style="color: red">*</span></label>
                      <input type="password" v-model="user.password" class="form-control" id="password"
                        placeholder="........." @input="clearError('password')" />
                      <small class="text-danger" v-if="passwordError">{{
                        passwordError
                      }}</small>
                    </div>
                  </div>
                </div>
              </fieldset>
              <div class="d-flex justify-content-between col-12 flex-row mt-4">
                <button @click="cancel" type="button" class="btn btn-outline-secondary">
                  Annuler
                </button>
                <button type="submit" class="btn user-primary-btn">
                  <i class="mdi mdi-content-save-outline mr-1"></i> Enregistrer l'utilisateur
                </button>
              </div>
              <!-- <div v-if="createSpinner" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
              role="status">
              <span class="sr-only">Loading...</span>
            </div> -->
            </form>
            <div v-if="createSpinner" class="spinner-border spinner-border-sm text-secocndary" style="font-size: 11px"
              role="status">
              <span class="sr-only">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    </div>

  </section>
</template>
<script>
import { LoginService } from "@/_services";
import { roleService } from "@/_services";
import { useToast, POSITION } from "vue-toastification";
export default {
  name: "create-patient",
  data() {
    return {
      currentUser: JSON.parse(localStorage.getItem("user")),
      // permission: JSON.parse(localStorage.getItem("permission")),
      // role_id: "",
      user: {
        name: "",
        sexe: "",
        adresse: "",
        email: "",
        telephone: "",
        password: "",
        prenom: "",
      },
      role_id: "",
      selectedRole: "",
      roles: [],
      role: {},
      nameError: "",
      prenomError: "",
      emailError: "",
      telephoneError: "",
      adresseError: "",
      role_idError: "",
      passwordError: "",
      sexeError: "",
      isEmailTaken: false,
      createSpinner: false,
      users: [],
    };
  },
  mounted() {
    roleService
      .getAllRoles()
      .then((res) => {
        console.log(res);
        this.roles = res.data.data;

        // Pré-sélectionner automatiquement le rôle Médecin/Doctor si demandé dans l'URL
        const requestedRole = this.$route.query.role;
        if (requestedRole && requestedRole.toLowerCase() === "doctor") {
          const doctorRole = this.roles.find((role) =>
            ["doctor", "médecin", "docteur", "medecin"].includes(
              (role.name || "").toLowerCase()
            )
          );
          if (doctorRole) {
            this.role_id = doctorRole.uuid;
          }
        }
      })
      .catch((error) => {
        console.log(error);
      });
  },
  methods: {
    cancel() {
      this.$router.push("/user/list");
    },

    // addUser() {
    //   // Validate form fields before submitting
    //   if (this.validateForm()) {
    //     this.user.role_id = this.role_id;

    //     // Enregistrez les données du patient dans la table "patients"
    //     LoginService.addUser(this.user).then((response) => {
    //       console.log("Résultat de l'ajout du user :", response);
    //       this.$toast.success("Utilisateur ajouté avec succès !", {
    //         position: POSITION.TOP_RIGHT,
    //         timeout: 3000,
    //         bodyStyle: {
    //           borderRadius: "10px",
    //           backgroundColor: "#f0f0f0",
    //           color: "#333",
    //           fontWeight: "bold",
    //         },
    //       });
    //       this.$router.push("/user/list");
    //     });
    //   }
    // },
    addUser() {
      // Validate form fields before submitting
      this.createSpinner = false; 
      if (this.validateForm()) {
        this.createSpinner = true; // Activer le spinner
        this.user.role_id = this.role_id;

        // Enregistrez les données de l'utilisateur
        LoginService.addUser(this.user)
          .then((response) => {
            console.log("Résultat de l'ajout du user :", response);
            // Forcer la mise à jour de la liste des utilisateurs (en passant le nouvel utilisateur)
            const createdUser = response.data?.data || response.data;
            this.$root.$emit("users-changed", { type: "created", user: createdUser });
            this.$toast.success("Utilisateur ajouté avec succès !", {
              position: POSITION.TOP_RIGHT,
              timeout: 3000,
              bodyStyle: {
                borderRadius: "12px",
                fontWeight: "600",
              },
            });
            this.$router.push("/user/list");
          })
          .catch((error) => {
            console.error("Erreur lors de l'ajout de l'utilisateur :", error);
            this.createSpinner = false;
            
            if (error.response && error.response.data && error.response.data.errors) {
              const errors = error.response.data.errors;
              if (errors.email) {
                this.isEmailTaken = true;
                this.emailError = errors.email[0];
              }
              this.$toast.error("Erreur de validation : veuillez vérifier les champs.", {
                position: POSITION.TOP_RIGHT,
                timeout: 4000
              });
            } else {
              this.$toast.error("Une erreur inattendue est survenue.", {
                position: POSITION.TOP_RIGHT,
                timeout: 4000
              });
            }
          });
      } else {
        // Feedback spécifique si la validation locale échoue
        const firstError = this.getFirstError();
        this.$toast.warning(firstError || "Veuillez vérifier tous les champs obligatoires.", {
          position: POSITION.TOP_RIGHT,
          timeout: 5000,
          bodyStyle: {
            borderRadius: "12px",
            fontWeight: "600",
          }
        });
      }
    },

    getFirstError() {
      if (this.nameError) return this.nameError;
      if (this.prenomError) return this.prenomError;
      if (this.emailError) return this.emailError;
      if (this.sexeError) return this.sexeError;
      if (this.role_idError) return this.role_idError;
      if (this.passwordError) return this.passwordError;
      if (this.telephoneError) return this.telephoneError;
      return null;
    },




    validateForm() {
      // Perform validation for each field
      let isValid = true;
      
      const cleanedName = (this.user.name || "").replace(/[0-9]/g, '');
      if (!cleanedName.trim()) {
        this.nameError = "Le nom est obligatoire et ne doit pas contenir de chiffres.";
        isValid = false;
      } else {
        this.nameError = "";
      }

      const cleanedPrenom = (this.user.prenom || "").replace(/[0-9]/g, '');
      if (!cleanedPrenom.trim()) {
        this.prenomError = "Le prénom est obligatoire et ne doit pas contenir de chiffres.";
        isValid = false;
      } else {
        this.prenomError = "";
      }

      if (!this.user.email) {
        this.emailError = "Le mail est obligatoire.";
        isValid = false;
      } else {
        this.emailError = "";
      }

      if (!this.role_id) {
        this.role_idError = "Le rôle est obligatoire.";
        isValid = false;
      } else {
        this.role_idError = "";
      }

      if (!this.user.sexe) {
        this.sexeError = "Le sexe est obligatoire.";
        isValid = false;
      } else {
        this.sexeError = "";
      }

      // Mot de passe validation logic
      const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!this.user.password) {
        this.passwordError = "Le mot de passe est obligatoire.";
        isValid = false;
      } else if (!passwordPattern.test(this.user.password)) {
        this.passwordError = "Le mot de passe doit comporter au moins 8 caractères avec une majuscule, une minuscule, un chiffre et un caractère spécial.";
        isValid = false;
      } else {
        this.passwordError = "";
      }

      // Telephone validation
      if (this.user.telephone) {
        const cleanedTel = this.user.telephone.replace(/[^0-9]/g, '');
        if (cleanedTel.length !== 10 || !cleanedTel.startsWith("01")) {
          this.telephoneError = "Le numéro doit comporter 10 chiffres (Standard Bénin) et commencer par 01";
          isValid = false;
        } else {
          this.telephoneError = "";
        }
      }
      
      return isValid;
    },



    clearError(field) {
      // For example, assuming your error variables are prefixed with the field name
      this[field + 'Error'] = '';
    },
  },
};
</script>
<style>
section.user-page {
  background-color: #f4f7fb;
  padding-top: 1rem;
}

.user-header .user-title {
  font-weight: 700;
  color: #011c61;
}

.user-header .user-subtitle {
  font-size: 0.9rem;
}

.section-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 0.75rem;
}

.user-primary-btn {
  background-color: #011c61;
  border-color: #011c61;
  border-radius: 999px;
  font-weight: 600;
  padding: 0.5rem 1.5rem;
  color: #fff;
  box-shadow: 0 4px 10px rgba(1, 28, 97, 0.25);
  transition: all 0.2s ease;
}

.user-primary-btn:hover {
  background-color: #022a8a;
  border-color: #022a8a;
  transform: translateY(-1px);
  color: #fff;
}

select {
  cursor: pointer;
  /* height: 43px !important; */
}

select,
input {
  text-transform: none;
}

.form-control {
  padding: 0px;
}

.card .card-title {
  text-transform: none;
}

fieldset {
  /* border: 1px solid #ccc; */

  padding: 10px;

  margin-bottom: 2px;

  border-radius: 5px;

  background-color: white;
  padding: 16px;
  border: 1px solid #eef2ff;
  border-radius: 12px;
}
</style>
