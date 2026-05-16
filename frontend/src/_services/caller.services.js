import axios from "axios";
import cacheService from "./cache.service";

// Variable pour éviter les doublons de toasts d'erreur réseau
let lastNetworkErrorToastTime = 0;
const NETWORK_ERROR_TOAST_COOLDOWN = 5000; // 5 secondes entre les toasts d'erreur réseau

// Configuration du retry pour les erreurs réseau
const MAX_RETRIES = 3; // Nombre maximum de tentatives
const RETRY_DELAY = 1000; // Délai initial entre les tentatives (1 seconde)
const RETRYABLE_ERROR_CODES = ['ERR_NETWORK', 'ERR_CONNECTION_RESET', 'ECONNRESET', 'ETIMEDOUT', 'ECONNREFUSED'];

/**
 * Vérifie si une erreur est retryable (erreur réseau temporaire)
 */
const isRetryableError = (error) => {
    if (!error) return false;
    if (error.response) return false;
    if (error.message?.includes('CORS') || error.message?.includes('Access-Control')) {
        return false;
    }
    return RETRYABLE_ERROR_CODES.includes(error.code) ||
        error.code === 'ERR_NETWORK' ||
        error.message?.includes('Network Error') ||
        error.message?.includes('Connection reset');
};

/**
 * Détecte automatiquement la base URL selon l'environnement
 */
const getBaseURL = () => {
    if (process.env.NODE_ENV === "production") {
        return `https://${window.location.hostname}/api/v1`;
    }
    return "http://127.0.0.1:8000/api/v1";
};

const baseURL = getBaseURL();

// Debug: Afficher l'URL de base en développement
if (process.env.NODE_ENV !== "production") {
    console.log("[DEBUG] MedKey Base URL:", baseURL);
}

const Axios = axios.create({
    baseURL: baseURL,
    timeout: 120000,
});

// Attacher les utilitaires Axios à l'instance pour un accès facile
Axios.CancelToken = axios.CancelToken;
Axios.isCancel = axios.isCancel;

/**
 * Retry une requête avec backoff exponentiel
 */
const retryRequest = async (config, retryCount = 0) => {
    if (retryCount >= MAX_RETRIES) {
        throw new Error(`Échec après ${MAX_RETRIES} tentatives`);
    }
    const delay = RETRY_DELAY * Math.pow(2, retryCount);
    await new Promise(resolve => setTimeout(resolve, delay));
    console.log(`[Retry] Tentative ${retryCount + 1}/${MAX_RETRIES} pour ${config.url}`);
    const retryConfig = {
        ...config,
        _retryCount: retryCount + 1
    };
    return Axios.request(retryConfig);
};

Axios.defaults.headers.common["Content-Type"] = "application/json";

/**
 * Wrapper pour localStorage
 */
const tenantStorage = {
    getItem: (key) => {
        return localStorage.getItem(key);
    },
    setItem: (key, value) => {
        localStorage.setItem(key, value);
    },
    removeItem: (key) => {
        localStorage.removeItem(key);
    },
    clear: () => {
        const sessionKeys = ["user", "access_token", "loggedIn", "permission", "hospital_id", "token"];
        sessionKeys.forEach(key => localStorage.removeItem(key));
    }
};

Axios.interceptors.request.use(
    function (config) {
        // OPTIMISATION: Vérifier le cache pour les requêtes GET
        if (config.method === 'get' && cacheService.shouldCache(config.method, config.url)) {
            const hasRefresh = config.params && config.params.refresh;
            
            if (hasRefresh) {
                // Créer une copie des params sans 'refresh' pour trouver la clé originale en cache
                const cleanParams = { ...config.params };
                delete cleanParams.refresh;
                
                // Supprimer l'ancienne entrée du cache
                cacheService.remove(config.url, cleanParams);
                
                // Mettre à jour les params de la requête actuelle
                config.params = cleanParams;
            } else {
                const cached = cacheService.get(config.url, config.params);
                if (cached !== null) {
                    return Promise.reject({
                        __fromCache: true,
                        data: cached,
                        status: 200,
                        statusText: 'OK',
                        headers: {},
                        config: config
                    });
                }
            }
        }

        config.metadata = { startTime: Date.now() };

        // Ajouter le token d'authentification
        const token = tenantStorage.getItem("access_token");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }

        // MULTI-TENANT: Ajouter les headers d'identification du tenant
        const hospitalId = tenantStorage.getItem("hospital_id");
        if (hospitalId) {
            config.headers["X-Hospital-Id"] = hospitalId;
        }

        // Envoyer le host original pour aider à la détection du domaine
        config.headers["X-Original-Host"] = window.location.host;

        config.headers["Accept"] = "application/json";
        config.headers["Accept-Language"] = "fr";

        return config;
    },
    function (error) {
        if (error && error.__fromCache) {
            return Promise.resolve({
                data: error.data,
                status: error.status,
                statusText: error.statusText,
                headers: error.headers,
                config: error.config
            });
        }
        return Promise.reject(error);
    }
);

Axios.interceptors.response.use(
    function (response) {
        if (response.config.metadata) {
            const duration = Date.now() - response.config.metadata.startTime;
            if (duration > 1000) {
                console.warn(`[Performance] Requête lente: ${response.config.url} (${duration}ms)`);
            }
        }

        const config = response.config;
        if (config && config.method === 'get' && cacheService.shouldCache(config.method, config.url)) {
            let ttl = 5 * 60 * 1000;
            if (config.url.includes('/users') || config.url.includes('/roles') || config.url.includes('/permissions')) {
                ttl = 15 * 60 * 1000;
            }
            if (config.url.includes('/patients') || config.url.includes('/movments') || config.url.includes('/factures')) {
                ttl = 1 * 60 * 1000;
            }
            if (config.url.includes('/search') || config.url.includes('/filter')) {
                return response;
            }
            cacheService.set(config.url, config.params, response.data, ttl);
        }

        if (config && ['post', 'put', 'patch', 'delete'].includes(config.method.toLowerCase())) {
            const urlParts = config.url.split('/').filter(p => p !== '');
            if (urlParts.length > 0) {
                const resourceBase = '/' + urlParts[0];
                cacheService.invalidate(resourceBase);
                
                // Invalidation croisée pour les ressources liées
                if (resourceBase === '/supplies' || resourceBase === '/stock_transfers') {
                    cacheService.invalidate('/store');
                }
                if (resourceBase === '/medical_acts') {
                    cacheService.invalidate('/pharmacy');
                }
            }
        }

        return response;
    },
    function (error) {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        if (error.response) {
            const status = error.response.status;
            if (status === 401) {
                tenantStorage.clear();
                if (window.location.pathname !== "/auth-pages/login") {
                    window.location.href = "/auth-pages/login";
                }
            }
        } else if (error.__fromCache) {
            // Re-resolve if it's a cache hit
            return Promise.resolve(error);
        } else if (error.request) {
            if (isRetryableError(error) && (error.config._retryCount || 0) < MAX_RETRIES) {
                return retryRequest(error.config, error.config._retryCount || 0);
            }
        }
        return Promise.reject(error);
    }
);

export { tenantStorage };
export default Axios;
