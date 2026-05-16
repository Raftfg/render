
import layoutPayment from "../pages/module-payment/layout/index-payment";
import layoutConfiguration from "../pages/configuration/layout/index-configuration";
import layoutCaisse from "../pages/module-caisse/layout/index-caisse";
import { productSpecificationService } from "@/_services";


export default[

    {
        path: "/service",
        component: layoutPayment,
        children: [{
            path: "facturation",
            name: "service.facturation",
            component: () =>
            import ("@/pages/module-payment/payment/facturation"),
        }, ],
    },


    {
        path: "/payement/configuration",
        component: layoutConfiguration,
        children: [
            {
                path: "",
                name: "payment.configuration",
                component: () => import("@/pages/module-payment/payment/configuration"),
            },
        ],
    },

    {
        path: "/payement",
        component: layoutPayment,
        children: [
            {
                path: "cash-register",
                name: "payment.cash.register",
                component: () => import("@/pages/module-payment/payment/select-cash-register"),
            },
            {
                path: "create",
                name: "payment.create",
                component: () => import("@/pages/module-payment/payment/create"),
            },
            {
                path: "list",
                name: "payment.list",
                component: () => import("@/pages/module-payment/payment/index"),
            },
            {
                path: "caisse",
                name: "payment.caisse",
                component: () => import("@/pages/module-payment/payment/caisse"),
            },
            {
                path: "rapport",
                name: "payment.rapport",
                component: () => import("@/pages/module-payment/payment/rapport"),
            },
            {
                path: "dashboard",
                name: "payment.dashboard",
                component: () => import("@/pages/module-payment/payment/dashboard"),
            },
        ],
    },

    {
        path: "/caisse/list",
        component: layoutConfiguration,
        children: [
            {
                path: "",
                name: "caisse.list",
                component: () => import("@/pages/module-caisse/caisse/index"),
            },
        ],
    },

    {
        path: "/caisse/planning-caisse",
        component: layoutConfiguration,
        children: [
            {
                path: "",
                name: "caisse.planning",
                component: () => import("@/pages/module-caisse/caisse/planning-caisse"),
            },
        ],
    },

    {
        path: "/caisse",
        component: layoutCaisse,
        children: [
            {
                path: "payement",
                name: "caisse.payement",
                component: () => import("@/pages/module-caisse/caisse/payement"),
            },
            {
                path: "bills",
                name: "caisse.bills",
                component: () => import("@/pages/module-caisse/caisse/bills"),
            },
            {
                path: "caisse",
                name: "caisse.index",
                component: () => import("@/pages/module-caisse/caisse/caisse"),
            },
            {
                path: "create",
                name: "caisse.create",
                component: () => import("@/pages/module-caisse/caisse/create"),
            },
            {
                path: "bordereaux-transfert",
                name: "caisse.bordereaux.transfert",
                component: () => import("@/pages/module-caisse/caisse/bordereaux-tranfert"),
            },
            {
                path: "rapport",
                name: "caisse.rapport",
                component: () => import("@/pages/module-caisse/caisse/rapport"),
            },
        ],
    },

    {
        path: "/facture/details/:reference",
        name: "billing.facture.details",
        component: () => import("@/pages/module-payment/payment/details-facture"),
        props: true,
    },






 







        // {
        //   path: "/facture/details/:id(\\d+)",
        //   name: "FactureDetails",
        //   component: () => import("@/pages/paiement/details-facture"),
        //   props: true,
        // },









]
