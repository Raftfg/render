// Layout spécifique au Super Admin
import SuperAdminLayout from "../layout/SuperAdminLayout.vue";

export default [
  {
    path: "/super-admin",
    component: SuperAdminLayout,
    meta: { requiresSuperAdmin: true },
    children: [
      {
        path: "",
        redirect: "dashboard"
      },
      {
        path: "dashboard",
        name: "super-admin-dashboard",
        component: () => import("@/pages/super-admin/Dashboard.vue"),
      },
      {
        path: "hospitals",
        name: "super-admin-hospitals",
        component: () => import("@/pages/super-admin/hospitals/Index.vue"),
      },
      {
        path: "plans",
        name: "super-admin-plans",
        component: () => import("@/pages/super-admin/plans/Index.vue"),
      },
      {
        path: "audit-logs",
        name: "super-admin-audit",
        component: () => import("@/pages/super-admin/audit/Index.vue"),
      }
    ],
  },
  {
    path: "/super-admin/login",
    name: "super-admin-login",
    component: () => import("@/pages/super-admin/Login.vue"),
    meta: { public: true } // Pas besoin d'être authentifié pour voir la page de login
  }
];
