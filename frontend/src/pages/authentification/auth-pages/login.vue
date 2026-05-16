<template>
  <div>
    <section class="login">
      <div class="container-scroller">
        <div class="container-fluid page-body-wrapper full-page-wrapper">
          <div class="content-wrapper d-flex align-items-center auth">
            <div class="row w-100 flex-grow justify-content-center">
              <div class="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-4 mx-auto text-center login-col">

                <div class="auth-form-light text-left pb-4 px-3 px-sm-4 rounded login-card">
                  <center>
                    <div class="logo text-center login-logo">
                      <img src="/assets/medkey4.png" alt="Logo" class="login-logo-img" />
                    </div>
                  </center>
                  <center> <small class="text-muted">Connexion </small> </center>

                  <form class="" @submit.prevent="login">
                    <div v-if="fromConnexionFlow" class="mb-2 p-2 small text-muted">
                      Connexion pour <strong>{{ user.email }}</strong>
                    </div>
                    <div v-show="!fromConnexionFlow" class="input-group mb-1 form-group p-2 login-input-group">
                      <div class="input-group-prepend">
                        <span class="input-group-text" id="basic-addon1" style="border: 1px solid #afafaf !important"><i
                            class="mdi mdi-email icon-sm text-dark align-middle"></i></span>
                      </div>
                      <br />
                      <div id="error" @click="dismissError()" hidden="true"
                        class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                        <strong class="font-bold">Erreur:</strong><br />
                        <span class="block sm:inline" id="info"></span>
                        <span class="absolute top-0 bottom-0 right-0 px-4 py-3" style="position: absolute; right: 10px; top: 10px;">
                          <svg style="width: 20px; height: 20px;" class="fill-current text-red-500" role="button" xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20">
                            <title>Close</title>
                            <path
                              d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z" />
                          </svg>
                        </span>
                      </div>
                      <div hidden="true" id="process" style="border-top-color: transparent"
                        class="w-20 h-20 border-lg bg-gradient-to-r from-green-500 via-blue-500 to-red-500 mx-auto border-solid rounded-full animate-spin">
                      </div>
                      <br />

                      <input type="email" v-model="user.email" class="form-control form-control-lg" placeholder="Email"
                        aria-label="email" id="exampleInputEmail1" aria-describedby="basic-addon1" />
                    </div>

                    <div class="input-group mb-0 form-group p-2 login-input-group">
                      <div class="input-group-prepend">
                        <span class="input-group-text" id="basic-addon1" style="border: 1px solid #afafaf !important"><i
                            class="mdi mdi-lock icon-sm text-dark align-middle"></i></span>
                      </div>

                      <input type="password" v-model="user.password" class="form-control form-control-lg"
                        placeholder="Password" aria-label="password" id="exampleInputPassword1"
                        aria-describedby="basic-addon1" />
                    </div>

                    <div class="recaptcha-container" v-if="isOnline">
                      <VueRecaptcha :sitekey="siteKey" :load-recaptcha-script="true" @verify="handleSuccess"
                        @error="handleError"></VueRecaptcha>
                    </div>
                    <div v-if="isChecked" class="mt-n2 p-2" style="color: red">
                      Veuillez cocher le recaptcha
                    </div>
                    <div v-if="isIncorrectPassword && !isInvalidPassword" class="mt-n2 p-2" style="color: red">
                      Mot de passe ou email incorrect
                    </div>
                    <div v-if="isInvalidPassword && !isIncorrectPassword" class="mt-n2 p-2" style="color: red">
                      Le mot de passe doit avoir au moins 8 caractères, au moins
                      une lettre majuscule, au moins une lettre minuscule et un
                      caractère spécial.
                    </div>
                    <div class="mt-n2 p-2">
                      <!-- <div v-if="loginSpinner" class="spinner-border spinner-border-sm text-primary"
                        style="font-size:11px" role="status">
                        <span class="sr-only">Loading...</span>
                      </div> -->
                      <!-- <div v-if="loginSpinner"  class="spinner-grow" style="width: 3rem; height: 3rem;" role="status">
                        <span class="sr-only">Loading...</span>
                      </div> -->
                      <div class="text-center">
                        <div v-if="loginSpinner" class="spinner-border text-success" role="status">
                          <span class="sr-only">Loading...</span>
                        </div>
                      </div>
                      <button type="submit" class="connect text-center btn btn-block legend-dots btn-connexion-green"
                        style="color: #2365ab">

                        <i class="mdi"></i>Se connecter
                      </button>
                    </div>
                    <div class="login-forgot-wrap font-weight-light p-3 p-sm-4">
                      <router-link to="/auth-pages/forget-password" class="text-info">

                        <span class="font-weight-bold " style="font-family: Times New Roman; color: #011c61;">Mot de passe
                          oublié ?</span>
                      </router-link>
                    </div>
                  </form>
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
import { computed, defineComponent } from "vue";
import { VueRecaptcha } from "vue-recaptcha";
import { LoginService, setLoggedIn } from "@/_services";
import { tenantStorage } from "@/_services/caller.services";

export default defineComponent({
  name: "LoginForm",
  components: {
    VueRecaptcha,
  },
  data() {
    return {
      user: {
        email: "",
        password: "",
        recaptcha: null,
      },
      loginSpinner: false,
      isChecked: false,
      isIncorrectPassword: false,
      isInvalidPassword: false,
      errorMessage: "",
      isOnline: navigator.onLine,
      /** true lorsque l'utilisateur arrive depuis le parcours connexion (email + établissement déjà choisis) */
      fromConnexionFlow: false,
    };
  },
  mounted() {
    localStorage.setItem("recaptcha", "");

    // Parcours multi-étapes : email et hospital_id passés par le backend (connexion)
    const email = this.$route?.query?.email;
    const hospitalId = this.$route?.query?.hospital_id;
    if (email) {
      this.user.email = email;
    }
    if (hospitalId) {
      localStorage.setItem("hospital_id", String(hospitalId));
      if (email) {
        this.fromConnexionFlow = true;
      }
    }

    // Vérification simplifiée pour éviter les conflits avec le router
    const existingUser = tenantStorage.getItem("user");
    const existingToken = tenantStorage.getItem("access_token");
    const hasSession =
      !!existingToken &&
      existingToken !== "undefined" &&
      existingToken !== "null" &&
      !!existingUser &&
      existingUser !== "undefined" &&
      existingUser !== "null";
    if (hasSession) {
      this.$router.push("/home");
    }
  },
  computed: {
    siteKey() {
      return "6LclcwQnAAAAAMl9RmJHufi43T8zSnNg89Iu2iay";
    },
  },
  methods: {
    // prefillFields() {
    //   if (this.resetEmail) {
    //     this.user.email = this.resetEmail;
    //     // Nettoyer l'e-mail stocké une fois qu'il a été utilisé
    //     localStorage.removeItem('resetEmail');
    //   }
    // },
    handleError() {
      localStorage.setItem("recaptcha", "");
      document.getElementById("info").innerHTML =
        "Erreur de vérification reCAPTCHA";
    },
    handleSuccess(response) {
      localStorage.setItem("recaptcha", response);
    },
    login() {
      if (!this.isOnline) {
        // Absence de connexion Internet, s'en passer du reCAPTCHA
        this.doLogin();
      } else {
        if (localStorage.getItem("recaptcha") === "") {
          this.isChecked = true;
        } else {
          this.isChecked = false;
          this.doLogin();
        }
      }
    },
    doLogin() {
      this.loginSpinner = true;
      LoginService.login(this.user)
        .then((response) => {
          // IMPORTANT: Ne jamais envoyer hospital_id depuis le frontend
          // Le backend le définit automatiquement depuis le tenant détecté

          // La structure backend peut varier (ex: data.data, data, ou racine)
          // Attention: Axios peut recevoir une string (JSON stringifié ou HTML/texte)
          const raw = response?.data;
          let rawObj = raw;
          if (typeof raw === "string") {
            try {
              rawObj = JSON.parse(raw);
            } catch (e) {
              // Pas du JSON: très probable que le backend renvoie une page HTML/texte
              console.error("Réponse /login non-JSON (string). Extrait:", raw.slice(0, 200));
              this.loginSpinner = false;
              this.errorMessage =
                "Le serveur a renvoyé une réponse non-JSON à /login (probablement une page HTML ou un texte). Vérifie l'endpoint et le middleware (API vs web).";
              return;
            }
          }

          const payload = rawObj?.data?.data ?? rawObj?.data ?? rawObj;
          const accessToken =
            payload?.access_token ??
            payload?.accessToken ??
            payload?.token ??
            rawObj?.access_token ??
            rawObj?.accessToken ??
            rawObj?.token ??
            // fallback: certains backends mettent le token en header
            response?.headers?.authorization;

          if (!accessToken) {
            console.error("Réponse /login sans token. Debug keys:", {
              rawType: typeof raw,
              rawKeys: rawObj && typeof rawObj === "object" ? Object.keys(rawObj) : typeof rawObj,
              rawDataKeys:
                rawObj?.data && typeof rawObj.data === "object"
                  ? Object.keys(rawObj.data)
                  : typeof rawObj?.data,
              payloadKeys:
                payload && typeof payload === "object" ? Object.keys(payload) : typeof payload,
            });
            this.loginSpinner = false;
            this.errorMessage =
              "Connexion réussie mais token manquant. Vérifiez la réponse de l'API /login.";
            return;
          }

          // Stocker hospital_id (optionnel car géré par le backend)
          const hospitalId = payload.hospital?.id || payload.user?.hospital_id;
          if (hospitalId) {
            localStorage.setItem("hospital_id", hospitalId);
          }
          if (payload.hospital) {
            const hospitalInfo = {
              name: payload.hospital.name ?? "",
              address: payload.hospital.address ?? "",
              city: payload.hospital.city ?? "",
              country: payload.hospital.country ?? "",
              phone: payload.hospital.phone ?? "",
            };
            localStorage.setItem("hospital", JSON.stringify(hospitalInfo));
          }

          // Mettez à jour l'état de connexion
          localStorage.setItem("loggedIn", "true");
          setLoggedIn(true);

          // Stocker le token immédiatement (nécessaire pour appeler /auth/user_current si besoin)
          tenantStorage.setItem("access_token", accessToken);

          // Récupérer l'utilisateur (certaines API /login ne renvoient pas user)
          const userFromPayload = payload?.user;
          const needsUserFetch = !(userFromPayload && typeof userFromPayload === "object");

          // Normaliser les permissions en tableau de libellés (strings)
          const rawPermissions = payload.permissions || [];
          const normalizedPermissions = Array.isArray(rawPermissions)
            ? rawPermissions
                .map((p) => (typeof p === "string" ? p : p?.name))
                .filter(Boolean)
            : Object.values(rawPermissions);

          tenantStorage.setItem(
            "permission",
            JSON.stringify(normalizedPermissions)
          );

          const resolveUser = needsUserFetch
            ? LoginService.usercurrent().then((res) => res?.data?.data || res?.data)
            : Promise.resolve(userFromPayload);

          return resolveUser.then((resolvedUser) => {
            if (!resolvedUser || typeof resolvedUser !== "object") {
              tenantStorage.clear();
              throw new Error("Utilisateur introuvable après connexion (user_current vide).");
            }

            // Normalisation: selon l'API, l'utilisateur peut être dans resolvedUser.user ou directement resolvedUser
            const sessionUser =
              (resolvedUser && typeof resolvedUser === "object" && resolvedUser.user && typeof resolvedUser.user === "object")
                ? resolvedUser.user
                : resolvedUser;

            tenantStorage.setItem("user", JSON.stringify(sessionUser));

            const mustChange =
              payload.must_change_password ||
              sessionUser.must_change_password;

            // Arrêter le spinner en cas de succès
            this.loginSpinner = false;

            console.log("Login success stored data:", {
              user: tenantStorage.getItem("user"),
              token: tenantStorage.getItem("access_token") ? "PRESENT" : "MISSING",
              hospital_id: localStorage.getItem("hospital_id"),
              loggedIn: localStorage.getItem("loggedIn"),
              must_change_password: mustChange,
            });

            // Redirection selon l'état du mot de passe
            if (mustChange) {
              return this.$router.replace("/auth-pages/first-change-password").catch(() => {});
            }
            // replace évite de rester sur /auth-pages/login dans l'historique
            return this.$router.replace("/home").catch(() => {});
          });
        })
        .catch((err) => {
          // Affichez le message d'erreur approprié
          console.error("Erreur de connexion:", err);
          
          // Arrêter le spinner
          this.loginSpinner = false;
          
          // Vérifier si c'est une erreur CORS (ne pas afficher d'erreur pour les erreurs CORS)
          const request = err.request;
          
          // Détection complète des erreurs CORS
          // Les erreurs CORS ont généralement :
          // - err.code === 'ERR_NETWORK'
          // - err.message === 'Network Error'
          // - request.status === 0 (bloqué par le navigateur)
          // - Pas de err.response (pas de réponse du serveur)
          // Détection améliorée des erreurs CORS
          // Les erreurs CORS se manifestent comme ERR_NETWORK avec "Network Error"
          // Caractéristiques principales :
          // - err.code === 'ERR_NETWORK'
          // - err.message === 'Network Error'
          // - request.status === 0 (bloqué par le navigateur avant d'atteindre le serveur)
          // - Pas de err.response (pas de réponse du serveur)
          const isCorsError = 
            // Erreur mentionnant explicitement CORS
            err.message?.includes('CORS') || 
            err.message?.includes('Access-Control') ||
            err.message?.includes('blocked by CORS policy') ||
            // ERR_NETWORK avec Network Error ET (status 0 OU pas de réponse) = CORS
            (err.code === 'ERR_NETWORK' && 
             err.message === 'Network Error' && 
             (!err.response) && // Pas de réponse du serveur (caractéristique principale de CORS)
             (request && (request.status === 0 || !request.responseText || request.readyState === 0 || request.readyState === 1))) ||
            // Toute erreur ERR_NETWORK sans réponse est probablement CORS
            (!err.response && err.code === 'ERR_NETWORK' && err.message === 'Network Error');
          
          if (isCorsError) {
            // Erreur CORS - ne pas afficher d'erreur à l'utilisateur (problème de configuration backend)
            console.warn("Erreur CORS détectée lors de la connexion (ignorée):", {
              code: err.code,
              message: err.message,
              status: request?.status,
              readyState: request?.readyState,
              hasResponse: !!err.response
            });
            // Ne pas afficher l'élément d'erreur pour les erreurs CORS
            const errorElement = document.getElementById("error");
            if (errorElement) {
              errorElement.hidden = true;
            }
            // Ne pas afficher de toast non plus pour les erreurs CORS (déjà géré par l'intercepteur)
            // Ne pas afficher les messages d'erreur de validation pour les erreurs CORS
            this.isIncorrectPassword = false;
            this.isInvalidPassword = false;
            return; // Ne pas continuer le traitement - IMPORTANT
          }
          
          // Si on arrive ici, ce n'est PAS une erreur CORS
          // Récupérer le message d'erreur du backend
          let errorMessage = "Mot de passe ou email incorrect";
          
          // Priorité 1: Message du backend
          if (err.response?.data?.message) {
            errorMessage = err.response.data.message;
          } else if (err.response?.data?.erreur) {
            errorMessage = err.response.data.erreur;
          } 
          // Priorité 2: Statut HTTP
          else if (err.response?.status === 401) {
            errorMessage = "Email ou mot de passe incorrect";
          } else if (err.response?.status === 422) {
            errorMessage = "Données invalides. Vérifiez vos informations.";
          } 
          // Priorité 3: Message d'erreur (mais pas "Network Error" car c'est probablement CORS)
          else if (err.message && err.message !== 'Network Error' && !err.message.includes('Network Error')) {
            errorMessage = err.message;
          }
          // Si c'est "Network Error" et que ce n'est pas CORS (déjà vérifié), c'est une vraie erreur réseau
          else if (err.message === 'Network Error' && err.code === 'ERR_NETWORK') {
            // C'est une vraie erreur réseau (pas CORS car déjà vérifié)
            errorMessage = "Problème de connexion. Vérifiez votre connexion internet.";
          }
          
          // Afficher l'erreur dans l'interface
          const errorElement = document.getElementById("error");
          const infoElement = document.getElementById("info");
          if (errorElement && infoElement) {
            infoElement.innerHTML = errorMessage;
            errorElement.hidden = false;
          }
          
          if (!this.user.password) {
            this.isInvalidPassword = true;
            this.isIncorrectPassword = false;
          } else {
            this.isInvalidPassword = false;
            this.isIncorrectPassword = true;
            this.errorMessage = errorMessage;
          }
        });
      // }
    },
    dismissError() {
      document.getElementById("error").hidden = true;
    },

  },

});
</script>

<style scoped>
.login {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  background-color: #dcdbe0;
  padding: 1rem 0;
  box-sizing: border-box;
}

.login-col {
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}

.login-card {
  box-shadow: 1px 2px 3px 2px #ccc;
  max-width: 100%;
}

.login-logo {
  margin-bottom: 0.5rem;
}

.login-logo-img {
  max-width: 50%;
  height: auto;
}

.login-input-group {
  min-height: 48px;
}

.login-input-group .form-control {
  min-height: 46px;
}

.login-forgot-wrap {
  text-align: right;
}

.connect {
  min-height: 48px;
  font-size: 1rem;
}

@media (min-width: 576px) {
  .login-logo-img {
    max-width: 40%;
  }

  .connect {
    font-size: 1.2rem;
  }
}

@media (max-width: 575.98px) {
  .login {
    padding: 0.5rem 0;
  }

  .login .content-wrapper.auth {
    padding-top: 1.5rem;
    padding-bottom: 1.5rem;
    align-items: flex-start;
  }

  .login-col {
    padding-left: 0.5rem;
    padding-right: 0.5rem;
  }

  .login-card {
    padding-left: 1rem !important;
    padding-right: 1rem !important;
  }

  .login-logo-img {
    max-width: 55%;
  }

  .login-forgot-wrap {
    text-align: center;
    padding: 0.75rem 1rem !important;
  }

  .auth-form-light .form-group.p-2 {
    padding: 0.5rem !important;
  }
}

@media (max-width: 374px) {
  .login-logo-img {
    max-width: 65%;
  }
}
</style>

<style>
.btn-connexion-green {
  border: 3px solid #011c61 !important;
  box-shadow: none !important;
  font-weight: 700 !important;
  color: white !important;
  background-color: #011c61;
}

.btn-connexion-green:hover {
  color: #011c61 !important;
  background-color: #ffffff !important;
}

.logo-brand {
  display: flex;
  justify-content: space-between;
}

.logo-brand img {
  margin-left: 0;
  margin-right: 10px;
}

.connect {
  color: #fff;
}

.underline-none:hover {
  text-decoration: none !important;
}

.recaptcha-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 78px;
  overflow: hidden;
}

@media screen and (max-width: 575.98px) {
  .recaptcha-container {
    transform: scale(0.9);
    transform-origin: center;
  }
}

@media screen and (max-width: 374px) {
  .recaptcha-container {
    transform: scale(0.8);
    transform-origin: center;
  }
}

@media screen and (max-height: 767px) {
  .recaptcha-container {
    min-height: 80px;
  }
}
</style>
