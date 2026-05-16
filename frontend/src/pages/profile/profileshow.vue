<template>
  <div class="profile-container py-4">
    <!-- Header Section -->
    <div class="profile-header mb-4 d-flex justify-content-between align-items-center animate-fade-in">
      <div>
        <h2 class="font-weight-bold text-main mb-1">Mon Profil</h2>
        <p class="text-muted small mb-0">Gérez vos informations personnelles et celles de votre établissement</p>
      </div>
      <div class="actions">
        <router-link
            v-if="user.uuid"
            :to="{ name: 'profile-update', params: { uuid: user.uuid } }"
            class="btn btn-main-action shadow-sm px-4"
          >
            <i class="mdi mdi-account-edit mr-1"></i> Modifier le profil
          </router-link>
      </div>
    </div>

    <div class="row g-4">
      <!-- Left Column: User Summary & Actions -->
      <div class="col-lg-4 animate-slide-up">
        <div class="card border-0 shadow-sm profile-user-card mb-4">
          <div class="card-body text-center p-4">
            <div class="avatar-wrapper mb-3 mx-auto shadow-sm">
                <img src="@/assets/images/user.png" alt="User Avatar" class="img-fluid rounded-circle" />
                <div class="online-status"></div>
            </div>
            <h4 class="font-weight-bold mb-1 text-capitalize">{{ user.prenom }} {{ user.name }}</h4>
            <p class="badge badge-soft-primary px-3 py-2 rounded-pill font-weight-bold">
              {{ (user.roles && user.roles[0]) ? user.roles[0].name : 'Utilisateur' }}
            </p>
            
            <div class="user-stats d-flex justify-content-around mt-4 pt-4 border-top">
                <div class="stat-item">
                    <span class="d-block font-weight-bold text-main">Dernière Connexion</span>
                    <small class="text-muted">Aujourd'hui, 09:42</small>
                </div>
            </div>
          </div>
        </div>

        <div class="card border-0 shadow-sm security-card">
            <div class="card-body p-4">
                <h6 class="font-weight-bold mb-3 d-flex align-items-center">
                    <i class="mdi mdi-shield-check-outline text-success mr-2 fs-4"></i>
                    Sécurité du compte
                </h6>
                <p class="small text-muted mb-4">Protégez votre compte en mettant régulièrement à jour votre mot de passe.</p>
                <router-link :to="{ path: '/profile/create' }" class="btn btn-outline-warning btn-block font-weight-bold py-2">
                    <i class="mdi mdi-key-variant mr-1"></i> Changer le mot de passe
                </router-link>
            </div>
        </div>
      </div>

      <!-- Right Column: Detailed Info -->
      <div class="col-lg-8">
        <!-- Personal Information Section -->
        <div class="card border-0 shadow-sm mb-4 animate-slide-up" style="animation-delay: 0.1s;">
          <div class="card-header bg-white border-bottom-0 pt-4 px-4">
            <h5 class="font-weight-bold mb-0 text-main">
                <i class="mdi mdi-account-card-details-outline mr-2"></i> Informations Personnelles
            </h5>
          </div>
          <div class="card-body p-4">
            <div class="row row-cols-1 row-cols-md-2 g-4">
              <div class="col mb-3">
                <label class="info-label text-muted small text-uppercase font-weight-bold">Nom Complet</label>
                <div class="info-value text-capitalize">{{ user.prenom }} {{ user.name }}</div>
              </div>
              <div class="col mb-3">
                <label class="info-label text-muted small text-uppercase font-weight-bold">Email Professionnel</label>
                <div class="info-value">{{ user.email || '—' }}</div>
              </div>
              <div class="col mb-3">
                <label class="info-label text-muted small text-uppercase font-weight-bold">Sexe</label>
                <div class="info-value text-capitalize">{{ user.sexe || '—' }}</div>
              </div>
              <div class="col mb-3">
                <label class="info-label text-muted small text-uppercase font-weight-bold">Téléphone</label>
                <div class="info-value">{{ user.telephone || '—' }}</div>
              </div>
              <div class="col-12 mb-3">
                <label class="info-label text-muted small text-uppercase font-weight-bold">Adresse Résidentielle</label>
                <div class="info-value">{{ user.adresse || '—' }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { LoginService } from "@/_services";

export default {
  name: "app-profil",
  data() {
    const stored = localStorage.getItem("user");
    return {
      user: stored ? JSON.parse(stored) : {},
    };
  },
  mounted() {
    this.refreshData();
  },
  created() {
    this.$root.$on("user-updated", this.updateUserInLocalStorage);
  },
  beforeDestroy() {
    this.$root.$off("user-updated", this.updateUserInLocalStorage);
  },
  methods: {
    refreshData() {
      if (this.user?.uuid) {
        LoginService.getUser(this.user.uuid)
          .then((res) => {
            this.user = res.data.data || this.user;
            localStorage.setItem("user", JSON.stringify(this.user));
          })
          .catch(() => {});
      }
    },
    updateUserInLocalStorage(updatedUser) {
      // Préserver les rôles s'ils manquent dans la réponse de mise à jour
      if (!updatedUser.roles && this.user.roles) {
        updatedUser.roles = this.user.roles;
      }
      this.user = updatedUser;
      localStorage.setItem("user", JSON.stringify(updatedUser));
    },
  },
};
</script>

<style scoped>
.profile-container {
  background-color: #f7f9fc;
  min-height: 100vh;
  margin: -25px -20px; /* Offset content wrapper padding if necessary */
  padding: 2.5rem !important;
}

.text-main { color: #011c61; }

.btn-main-action {
  background-color: #011c61;
  color: #fff;
  border-radius: 12px;
  font-weight: 600;
  padding: 10px 20px;
  transition: all 0.3s;
}
.btn-main-action:hover {
  background-color: #022a8a;
  transform: translateY(-2px);
  color: #fff;
}

.card {
  border-radius: 20px;
}

.avatar-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
}
.avatar-wrapper img {
    border: 4px solid #fff;
    background-color: #f0f3ff;
}

.online-status {
  position: absolute;
  bottom: 5px;
  right: 15px;
  width: 18px;
  height: 18px;
  background-color: #4caf50;
  border: 3px solid #fff;
  border-radius: 50%;
}

.badge-soft-primary {
  background-color: #f0f3ff;
  color: #011c61;
}

.info-label {
  letter-spacing: 0.05em;
  margin-bottom: 0.35rem;
  display: block;
}

.info-value {
  font-size: 1.05rem;
  font-weight: 600;
  color: #2e384d;
}

.establishment-detail-box {
    background-color: #fff;
    transition: all 0.3s ease;
}
.establishment-detail-box:hover {
    border-color: #011c61 !important;
    background-color: #fcfdfe;
}

.bg-soft-info {
    background-color: #e6f7ff;
}

.animate-fade-in {
  animation: fadeIn 0.6s ease both;
}
.animate-slide-up {
  animation: slideUp 0.6s ease both;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fs-4 { font-size: 1.5rem; }
.text-capitalize { text-transform: capitalize; }
</style>
