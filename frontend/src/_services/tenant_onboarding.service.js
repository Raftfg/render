import Axios from "./caller.services";

// API publique (plateforme) pour l'inscription des tenants
export const registerTenant = (payload) => {
  return Axios.post("/public/tenants/register", payload);
};

export const getTenantStatus = (uuid) => {
  return Axios.get(`/public/tenants/${uuid}/status`);
};

/**
 * Échange un token d'auto-connexion one-time contre une session (access_token, user, permissions).
 * Utilisé après le provisioning pour connecter l'utilisateur et le rediriger vers /home.
 */
export const consumeAutologinToken = (token) => {
  return Axios.post("/public/tenants/autologin/consume", { token });
};

export const getTenantSettings = () => {
  return Axios.get("/tenant/settings");
};

export const updateTenantSettings = (data) => {
  return Axios.put("/tenant/settings", data);
};

// ── Compatibilité Wizard ──
// Ces fonctions existaient dans l'ancienne branche wizard et sont encore
// importées par OnboardingWizard.vue et les pages de profil.
// Elles sont branchées sur les endpoints tenant/settings existants.

export const getWizardState = () => {
  return Axios.get("/tenant/settings");
};

export const saveWizardHospitalInfo = (data) => {
  return Axios.put("/tenant/settings", data);
};

export const saveWizardLanguage = (data) => {
  return Axios.put("/tenant/settings", data);
};

export const completeWizard = () => {
  return Promise.resolve({ data: { success: true } });
};
