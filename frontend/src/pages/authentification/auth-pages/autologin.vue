<template>
  <div>
    <section class="login">
      <div class="container-scroller">
        <div class="container-fluid page-body-wrapper full-page-wrapper">
          <div class="content-wrapper d-flex align-items-center auth">
            <div class="row w-100 flex-grow">
              <div class="col-xl-4 col-lg-6 mx-auto text-center">
                <div class="auth-form-light text-left pb-4 px-3 rounded" style="box-shadow: 1px 2px 3px 2px #ccc">
                  <center>
                    <div class="logo text-center">
                      <img src="@/assets/images/medkey4.png" style="max-width: 40%" />
                    </div>
                  </center>
                  <center><small class="text-muted">Connexion automatique</small></center>

                  <div v-if="loading" class="mt-4 p-4 text-center">
                    <div class="spinner-border text-success" role="status">
                      <span class="sr-only">Chargement...</span>
                    </div>
                    <p class="mt-2 mb-0">Création de votre session...</p>
                  </div>

                  <div v-else-if="error" class="mt-4 p-4">
                    <div class="alert alert-danger small">
                      {{ error }}
                    </div>
                    <router-link to="/auth-pages/login" class="btn btn-block btn-outline-primary">
                      Aller à la page de connexion
                    </router-link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";
import { consumeAutologinToken } from "@/_services/tenant_onboarding.service";
import { tenantStorage } from "@/_services/caller.services";

export default defineComponent({
  name: "Autologin",
  data() {
    return {
      loading: true,
      error: null,
    };
  },
  mounted() {
    const token = this.$route.query.token;
    if (!token) {
      this.error = "Lien d'auto-connexion invalide (token manquant).";
      this.loading = false;
      return;
    }
    this.applyAutologin(token);
  },
  methods: {
    async applyAutologin(token) {
      try {
        const res = await consumeAutologinToken(token);
        const payload = res.data.data || res.data;

        const hospitalId = payload.hospital?.id || payload.user?.hospital_id;
        if (hospitalId) {
          localStorage.setItem("hospital_id", hospitalId);
        }

        localStorage.setItem("loggedIn", "true");
        tenantStorage.setItem("user", JSON.stringify(payload.user));
        tenantStorage.setItem("access_token", payload.access_token);

        const rawPermissions = payload.permissions || [];
        const normalizedPermissions = Array.isArray(rawPermissions)
          ? rawPermissions.map((p) => (typeof p === "string" ? p : p?.name)).filter(Boolean)
          : Object.values(rawPermissions);
        tenantStorage.setItem("permission", JSON.stringify(normalizedPermissions));

        const redirectTo = payload.redirect_to || "/home";
        this.loading = false;

        // Toujours rediriger vers le dashboard (session automatique après provisioning).
        this.$router.replace(redirectTo);
      } catch (err) {
        this.loading = false;
        const msg =
          err.response?.data?.message ||
          "Ce lien d'auto-connexion est expiré ou invalide.";
        this.error = msg;
      }
    },
  },
});
</script>

<style scoped>
.login {
  position: relative;
  min-height: 100vh;
  background-color: #dcdbe0;
}
</style>

