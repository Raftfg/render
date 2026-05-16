/**
 * Super Admin API Service
 * Gère toutes les communications avec les routes /api/super-admin/*
 */
import axios from 'axios';

const BASE_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000';
const PREFIX   = `${BASE_URL}/api/super-admin`;

// Instance axios isolée pour le Super Admin (guard différent du tenant)
const api = axios.create({ baseURL: PREFIX });

// Injection automatique du token Super Admin
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('sa_access_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Redirection vers login si token expiré
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem('sa_access_token');
            localStorage.removeItem('sa_admin');
            window.location.href = '/super-admin/login';
        }
        return Promise.reject(err);
    }
);

export default {
    // ─── Auth ─────────────────────────────────────────────────────
    login:  (data)  => api.post('/auth/login', data),
    logout: ()      => api.post('/auth/logout'),
    me:     ()      => api.get('/auth/me'),

    // ─── Dashboard ────────────────────────────────────────────────
    getDashboardStats:    ()       => api.get('/dashboard/stats'),
    getDashboardCharts:   ()       => api.get('/dashboard/charts'),
    getRecentActivity:    ()       => api.get('/dashboard/recent-activity'),

    // ─── Hôpitaux ─────────────────────────────────────────────────
    getHospitals:   (params)       => api.get('/hospitals', { params }),
    getHospital:    (id)           => api.get(`/hospitals/${id}`),
    updateHospital: (id, data)     => api.put(`/hospitals/${id}`, data),
    suspendHospital:(id, data)     => api.post(`/hospitals/${id}/suspend`, data),
    reactivateHospital: (id)       => api.post(`/hospitals/${id}/reactivate`),
    changeHospitalPlan: (id, data) => api.post(`/hospitals/${id}/change-plan`, data),

    // ─── Plans ────────────────────────────────────────────────────
    getPlans:       ()             => api.get('/plans'),
    getPlan:        (id)           => api.get(`/plans/${id}`),
    createPlan:     (data)         => api.post('/plans', data),
    updatePlan:     (id, data)     => api.put(`/plans/${id}`, data),
    deletePlan:     (id)           => api.delete(`/plans/${id}`),
    duplicatePlan:  (id)           => api.post(`/plans/${id}/duplicate`),

    // ─── Audit ────────────────────────────────────────────────────
    getAuditLogs:   (params)       => api.get('/audit-logs', { params }),
    getAuditLog:    (id)           => api.get(`/audit-logs/${id}`),
    getAuditStats:  ()             => api.get('/audit-logs/stats'),
};
