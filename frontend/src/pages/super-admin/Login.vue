<template>
  <div class="auth-layout-wrap bg-primary-gradient">
    <div class="auth-content shadow-lg rounded">
      <div class="card o-hidden border-0">
        <div class="row m-0">
          <!-- Partie Gauche : Logo -->
          <div class="col-md-5 text-center d-flex flex-column justify-content-center align-items-center" style="background-color: #f8f9fa; padding: 4rem 2rem;">
            <div class="auth-logo text-center">
              <img src="@/assets/images/logo.png" alt="MedKey Logo" class="img-fluid" style="max-width: 180px;" />
            </div>
          </div>

          <!-- Partie Droite : Formulaire -->
          <div class="col-md-7 d-flex align-items-center">
            <div class="p-4 p-md-5 w-100">
              <h1 class="mb-4 text-24 font-weight-bold" style="color: #011c61;">Connexion Super Admin</h1>
              
              <b-alert v-if="error" show variant="danger" class="mt-2">{{ error }}</b-alert>

              <form @submit.prevent="login">
                <div class="form-group mb-3">
                  <label for="email" class="text-muted font-weight-600">Adresse Email</label>
                  <input
                    id="email"
                    class="form-control form-control-rounded form-control-lg"
                    type="email"
                    v-model="email"
                    required
                    placeholder="admin@medkey.com"
                  />
                </div>
                <div class="form-group mb-4">
                  <label for="password" class="text-muted font-weight-600">Mot de passe</label>
                  <input
                    id="password"
                    class="form-control form-control-rounded form-control-lg"
                    type="password"
                    v-model="password"
                    required
                    placeholder="••••••••"
                  />
                </div>
                <button
                  type="submit"
                  class="btn btn-primary btn-block btn-rounded mt-4 py-2 text-uppercase font-weight-bold"
                  style="background-color: #011c61; border-color: #011c61; font-size: 1.1rem; letter-spacing: 0.5px;"
                  :disabled="loading"
                >
                  <span v-if="loading" class="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                  {{ loading ? 'Connexion...' : 'Se connecter' }}
                </button>
              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import superAdminService from "@/_services/superAdminService";

export default {
  name: "SuperAdminLogin",
  data() {
    return {
      email: "",
      password: "",
      loading: false,
      error: null,
    };
  },
  methods: {
    async login() {
      this.loading = true;
      this.error = null;
      try {
        const response = await superAdminService.login({
          email: this.email,
          password: this.password,
        });

        if (response.data.success) {
          localStorage.setItem("sa_access_token", response.data.data.token);
          localStorage.setItem("sa_admin", JSON.stringify(response.data.data.admin));
          this.$router.push({ name: "super-admin-dashboard" });
        } else {
            this.error = response.data.message || "Erreur de connexion";
        }
      } catch (err) {
        this.error = err.response?.data?.message || "Identifiants incorrects ou erreur réseau.";
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.auth-layout-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.bg-primary-gradient {
  background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
}
.auth-content {
  min-width: 750px;
  max-width: 1000px;
}
</style>
