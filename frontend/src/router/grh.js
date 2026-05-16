import layoutGRH from "../pages/module-GRH/layout/index-grh";

export default [
    {
        path: "/grh",
        component: layoutGRH,
        children: [
            {
                path: "list",
                name: "grh.list",
                component: () => import("@/pages/module-GRH/grh/index"),
            },
            {
                path: "update/:uuid",
                name: "grh.update",
                component: () => import("@/pages/module-GRH/grh/update"),
                props: true,
            },
            {
                path: "detail/:uuid",
                name: "grh.detail",
                component: () => import("@/pages/module-GRH/grh/detail"),
                props: true,
            },
            {
                path: "create",
                name: "grh.create",
                component: () => import("@/pages/module-GRH/grh/create"),
            },
            // Plannings
            {
                path: "plannings",
                name: "grh.plannings",
                component: () => import("@/pages/module-GRH/plannings/index"),
            },
            {
                path: "plannings/create",
                name: "grh.plannings.create",
                component: () => import("@/pages/module-GRH/plannings/create"),
            },
            {
                path: "plannings/:uuid",
                name: "grh.plannings.detail",
                component: () => import("@/pages/module-GRH/plannings/detail"),
                props: true,
            },
            // Congés
            {
                path: "vacations",
                name: "grh.vacations",
                component: () => import("@/pages/module-GRH/vacations/index"),
            },
            {
                path: "vacations/create",
                name: "grh.vacations.create",
                component: () => import("@/pages/module-GRH/vacations/create"),
            },
            // Formations
            {
                path: "formations",
                name: "grh.formations",
                component: () => import("@/pages/module-GRH/formations/index"),
            },
            {
                path: "formations/create",
                name: "grh.formations.create",
                component: () => import("@/pages/module-GRH/formations/create"),
            },
            {
                path: "formations/update/:uuid",
                name: "grh.formations.update",
                component: () => import("@/pages/module-GRH/formations/update"),
                props: true,
            },
            // Performance
            {
                path: "performance",
                name: "grh.performance",
                component: () => import("@/pages/module-GRH/performance/index"),
            },
            {
                path: "performance/create",
                name: "grh.performance.create",
                component: () => import("@/pages/module-GRH/performance/create"),
            },
            {
                path: "performance/:uuid",
                name: "grh.performance.detail",
                component: () => import("@/pages/module-GRH/performance/detail"),
                props: true,
            },
            // Discipline
            {
                path: "disciplinary",
                name: "grh.disciplinary",
                component: () => import("@/pages/module-GRH/disciplinary/DisciplinaryIndex.vue"),
            },
            // Payroll
            {
                path: "payroll",
                name: "grh.payroll",
                component: () => import("@/pages/module-GRH/payroll/PayrollIndex.vue"),
            },
            {
                path: "salary-config",
                name: "grh.salary-config",
                component: () => import("@/pages/module-GRH/payroll/SalaryConfig.vue"),
            },
        ],
    },
];
