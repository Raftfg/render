import layoutPharmacy from "../pages/module-pharmacy/layout/index-pharmacy";

function loadPharmacyView(importer, label) {
  return async () => {
    // #region agent log
    fetch('http://127.0.0.1:7860/ingest/382391b1-34f1-4811-86db-a2283c90bd0c',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'4d1776'},body:JSON.stringify({sessionId:'4d1776',runId:'pre-fix',hypothesisId:'A|B|C',location:'router/pharmacy.js:5',message:'Loading pharmacy route component',data:{label},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    const mod = await importer();
    const comp = mod && (mod.default || mod);
    // #region agent log
    fetch('http://127.0.0.1:7860/ingest/382391b1-34f1-4811-86db-a2283c90bd0c',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'4d1776'},body:JSON.stringify({sessionId:'4d1776',runId:'pre-fix',hypothesisId:'A|B|C',location:'router/pharmacy.js:9',message:'Loaded pharmacy route component',data:{label,modKeys:mod?Object.keys(mod):null,hasDefault:!!(mod&&mod.default),compType:typeof comp,compName:comp&&comp.name,hasRender:!!(comp&&comp.render),hasTemplate:!!(comp&&comp.template)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return comp;
  };
}

export default [
  //---------------------------------------Start Pharmacy Routes---------------------------------------
  {
    path: "/sale",
    component: layoutPharmacy,
    children: [
      {
        path: "create",
        name: "sale.create",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/sale/create"), "sale.create"),
      },
    ],
  },

  {
    path: "/sale",
    component: layoutPharmacy,
    children: [
      {
        path: "list",
        name: "sale.list",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/sale/index"), "sale.list"),
      },
    ],
  },

  {
    path: "/caisse",
    component: layoutPharmacy,
    children: [
      {
        path: "state",
        name: "pharmacy.caisse.state",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/caisse/state"), "pharmacy.caisse.state"),
      },
    ],
  },

  {
    path: "/caisse/bills",
    component: layoutPharmacy,
    children: [
      {
        path: "list",
        name: "pharmacy.caisse.bills",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/caisse/bills"), "pharmacy.caisse.bills"),
      },
    ],
  },

 
  

  {
    path: "/pharmacy",
    component: layoutPharmacy,
    children: [
      {
        path: "sale",
        name: "pharmacy.sale",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/sale/payement"), "pharmacy.sale"),
      },
    ],
  },

  {
    path: "/destock",
    component: layoutPharmacy,
    children: [
      {
        path: "create",
        name: "pharmacy.destock.create",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/destock/create"), "pharmacy.destock.create"),
      },
    ],
  },

  {
    path: "/destock",
    component: layoutPharmacy,
    children: [
      {
        path: "list",
        name: "pharmacy.destock.list",
        component: loadPharmacyView(() => import("@/pages/module-pharmacy/destock/index"), "pharmacy.destock.list"),
      },
    ],
  },

  //---------------------------------------End Pharmacy Routes---------------------------------------
];
