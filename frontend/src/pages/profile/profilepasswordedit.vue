<template>
  <div class="password-edit-container py-4 animate-fade-in">
    <!-- Header Section -->
    <div class="page-header mb-4">
      <h2 class="font-weight-bold text-main mb-1">Sécurité du compte</h2>
      <p class="text-muted small">Mettez à jour votre mot de passe pour garantir la sécurité de vos données</p>
    </div>

    <div class="row">
      <div class="col-lg-6 mx-auto">
        <div class="card border-0 shadow-sm" style="border-radius: 20px;">
          <div class="card-header bg-white border-bottom-0 pt-4 px-4">
            <h5 class="font-weight-bold mb-0 text-main">
                <i class="mdi mdi-lock-reset mr-2"></i> Modification du mot de passe
            </h5>
          </div>
          <div class="card-body p-4">
            <form @submit.prevent="changePassword">
              <div class="mb-4">
                <label class="form-label font-weight-600">Ancien mot de passe <span class="text-danger">*</span></label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-right-0" style="border-radius: 10px 0 0 10px;"><i class="mdi mdi-lock-outline font-weight-bold" style="color: #011c61;"></i></span>
                    <input :type="showOld ? 'text' : 'password'" v-model="user.old_password" class="form-control akasi-input" placeholder="••••••••" required>
                    <button type="button" class="btn btn-light border-left-0" style="border: 1px solid #e3e8f6; border-radius: 0 10px 10px 0;" @click="showOld = !showOld">
                        <i class="mdi" :class="showOld ? 'mdi-eye-off' : 'mdi-eye'"></i>
                    </button>
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label font-weight-600">Nouveau mot de passe <span class="text-danger">*</span></label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-right-0" style="border-radius: 10px 0 0 10px;"><i class="mdi mdi-key-variant font-weight-bold" style="color: #011c61;"></i></span>
                    <input :type="showNew ? 'text' : 'password'" v-model="user.new_password" class="form-control akasi-input" placeholder="••••••••" required>
                    <button type="button" class="btn btn-light border-left-0" style="border: 1px solid #e3e8f6; border-radius: 0 10px 10px 0;" @click="showNew = !showNew">
                        <i class="mdi" :class="showNew ? 'mdi-eye-off' : 'mdi-eye'"></i>
                    </button>
                </div>
                <div class="password-requirements mt-2">
                    <div class="d-flex align-items-center mb-1" :class="user.new_password.length >= 8 ? 'text-success' : 'text-muted'">
                        <i class="mdi mr-1" :class="user.new_password.length >= 8 ? 'mdi-check-circle' : 'mdi-circle-outline'"></i>
                        <small>Min. 8 caractères</small>
                    </div>
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label font-weight-600">Confirmer le nouveau mot de passe <span class="text-danger">*</span></label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-right-0" style="border-radius: 10px 0 0 10px;"><i class="mdi mdi-lock-check font-weight-bold" style="color: #011c61;"></i></span>
                    <input :type="showConfirm ? 'text' : 'password'" v-model="user.confirm_password" class="form-control akasi-input" placeholder="••••••••" required>
                    <button type="button" class="btn btn-light border-left-0" style="border: 1px solid #e3e8f6; border-radius: 0 10px 10px 0;" @click="showConfirm = !showConfirm">
                        <i class="mdi" :class="showConfirm ? 'mdi-eye-off' : 'mdi-eye'"></i>
                    </button>
                </div>
                <small v-if="user.confirm_password && user.new_password !== user.confirm_password" class="text-danger mt-1 d-block">
                    Les mots de passe ne correspondent pas
                </small>
              </div>

              <div class="alert alert-warning border-0 rounded-lg small mb-4" style="background-color: #fff9e6; color: #856404;">
                <i class="mdi mdi-alert-circle-outline mr-1"></i>
                Le mot de passe doit comporter au moins une majuscule, une minuscule, un chiffre et un caractère spécial.
              </div>

              <div class="d-flex justify-content-between mt-5">
                <router-link to="/profile/list" class="btn btn-light rounded-pill px-4">Annuler</router-link>
                <button type="submit" class="btn btn-main-action shadow px-5 py-2" :disabled="saving || !isFormValid">
                    <span v-if="!saving"><i class="mdi mdi-shield-key mr-1"></i> Mettre à jour</span>
                    <span v-else><i class="mdi mdi-loading mdi-spin mr-1"></i>...</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { LoginService } from "@/_services";
import { POSITION } from "vue-toastification";

export default {
  name: "reset-password-page",
  data() {
    return {
      user: {
        old_password: "",
        new_password: "",
        confirm_password: "",
      },
      saving: false,
      showOld: false,
      showNew: false,
      showConfirm: false,
    };
  },
  computed: {
    isFormValid() {
      return (
        this.user.old_password &&
        this.user.new_password &&
        this.user.new_password === this.user.confirm_password &&
        this.user.new_password.length >= 8
      );
    },
  },
  methods: {
    changePassword() {
      if (!this.isPasswordComplex(this.user.new_password)) {
        this.showToast("Le mot de passe ne respecte pas les critères de complexité.", "error");
        return;
      }

      this.saving = true;
      LoginService.updateProfilPas(this.user)
        .then(() => {
          this.showToast("Mot de passe mis à jour avec succès !", "success");
          this.$router.push("/profile/list");
        })
        .catch((error) => {
          const message = error.response?.data?.message || "L'ancien mot de passe est incorrect.";
          this.showToast(message, "error");
        })
        .finally(() => {
          this.saving = false;
        });
    },
    isPasswordComplex(password) {
      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      return regex.test(password);
    },
    showToast(message, type) {
      this.$toast[type](message, {
        position: POSITION.TOP_RIGHT,
        timeout: 4000,
        bodyStyle: { borderRadius: "12px", fontWeight: "600" },
      });
    },
  },
};
</script>

<style scoped>
.password-edit-container {
  background-color: #f7f9fc;
  min-height: 100vh;
  margin: -25px -20px;
  padding: 2.5rem !important;
}

.text-main { color: #011c61; }

.akasi-input {
  border: 1px solid #e3e8f6;
  border-left: none;
  border-right: none;
  background-color: white;
  padding: 12px 15px;
  font-weight: 500;
  transition: all 0.3s;
}

.akasi-input:focus {
  border-color: #011c61;
  box-shadow: none;
  background-color: white;
  outline: none;
}

.btn-main-action {
  background-color: #011c61;
  color: #fff;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s;
}
.btn-main-action:hover {
  background-color: #022a8a;
  transform: translateY(-2px);
  color: #fff;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease both;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.font-weight-600 { font-weight: 600; }
</style>
