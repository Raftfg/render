<template>
  <div id="app">
    <router-view></router-view>
  </div>

</template>

<script>
// import { useRecaptchaProvider } from "vue-recaptcha";

export default {
  name: "app",
};
// useRecaptchaProvider();
</script>

<style lang="scss">
@import "./styles/tokens.css";
@import "./styles/bootstrap-theme.css";
@import "./styles/app-shell.css";
@import "../node_modules/@mdi/font/css/materialdesignicons.min.css";
@import "../node_modules/flag-icon-css/css/flag-icon.min.css";
@import "../node_modules/font-awesome/css/font-awesome.min.css";
@import "../node_modules/simple-line-icons/css/simple-line-icons.css";
@import "../node_modules/ti-icons/css/themify-icons.css";
@import "../node_modules/sweetalert2/dist/sweetalert2.min.css";
@import "../node_modules/vue-snotify/styles/material.css";
@import "../node_modules/codemirror/lib/codemirror.css";
@import "../node_modules/fullcalendar/dist/fullcalendar.css";
@import "../node_modules/c3/c3.min.css";
@import "../node_modules/chartist/dist/chartist.min.css";
@import "./assets/scss/style";

/* FIX MENU HORIZONTAL ALIGNMENT - TRIDENT APPROACH */
#nav-medkey-list {
  display: table !important;
  width: auto !important;
  white-space: nowrap !important;
  list-style: none !important;
}

#nav-medkey-list .menu-item {
  display: table-cell !important;
  white-space: nowrap !important;
  float: none !important;
}

.menu-link, .menu-link *, .word, .char {
  white-space: nowrap !important;
  display: inline !important;
  float: none !important;
}

/* SUPPRESSION PUCES (POINTS) */
#nav-medkey-list .menu-link::before,
#nav-medkey-list .menu-item::before {
  content: none !important;
  display: none !important;
}

.menu-link {
  padding: 0 10px !important;
  min-width: max-content !important;
}

@media (max-width: 1400px) {
  .menu-link {
    font-size: 13px !important;
    padding: 0 5px !important;
  }
}

/* Correction des z-index pour les modales */
#template-header.navbar,
.navbar.default-layout-navbar.fixed-top {
  z-index: 1020 !important;
}

/* On s'assure que les conteneurs ne bloquent pas les modales */
.main-panel, .content-wrapper, .page-body-wrapper {
  position: static !important;
}

/* Forcer le z-index des modales et backdrops au niveau global */

/* Fallback z-index in case modal-open class is missing */
.modal {
  z-index: 2000 !important;
}
.modal-backdrop {
  z-index: 1990 !important;
}

body.modal-open .modal {
  z-index: 2000 !important;
  pointer-events: auto !important;
}


body.modal-open .modal-backdrop {
  z-index: 1990 !important;
}

/* Désactiver l'opacité du backdrop Bootstrap pour que le contenu reste non grisé */
.modal-backdrop,
.modal-backdrop.show {
  opacity: 0 !important;
  background-color: transparent !important;
  /* CRITIQUE: Le backdrop transparent ne doit PAS capturer les clics */
  pointer-events: none !important;
}

/* Safety: keep modal and all its content explicitly clickable */
.modal.show {
  pointer-events: auto !important;
}
.modal.show .modal-dialog,
.modal.show .modal-content {
  pointer-events: auto !important;
}

/* Garantir que les champs de saisie dans les modales reçoivent les clics */
.modal-content input, 
.modal-content select, 
.modal-content textarea, 
.modal-content button {
  pointer-events: auto !important;
  position: relative;
  z-index: 1070 !important;
}

.main-panel .app-footer,
.main-panel .footer {
  position: relative;
  z-index: 1 !important;
}

/* === STYLES GLOBAUX PREMIUM === */
.bg-main {
  background-color: #011c61 !important;
}

.btn-main-action {
  background-color: #011c61 !important;
  border: none !important;
  color: white !important;
  border-radius: 10px !important;
  transition: all 0.3s ease;
}

.btn-main-action:hover {
  background-color: #022a8a !important;
  box-shadow: 0 5px 15px rgba(1, 28, 97, 0.3) !important;
  transform: translateY(-2px);
}
</style>
