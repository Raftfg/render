<template>
  <section class="container-scroller dme-page">
    <div class="row">
      <div class="col-lg-12 grid-margin stretch-card">
        <div class="card dme-shell">
          <div class="card-body">
            <!-- Header -->
            <div class="dme-header d-flex justify-content-between align-items-center mb-3">
              <div class="d-flex align-items-center">
                <div class="dme-header-icon mr-3">
                  <i class="mdi mdi-folder-account-outline"></i>
                </div>
                <div>
                  <h3 class="dme-title mb-1">Dossier Médical Électronique</h3>
                  <p class="dme-subtitle mb-0 text-muted">
                    Vue synthétique et détaillée du parcours de soins du patient
                  </p>
                </div>
              </div>
              <button class="btn btn-outline-secondary btn-sm dme-back-btn" @click="$router.push('/patients/list')">
                <i class="mdi mdi-arrow-left mr-1"></i>
                <span>Retour à la liste</span>
              </button>
            </div>

            <!-- Skeleton Loader -->
            <div v-if="isLoading" class="row mt-4 dme-layout">
              <div class="col-md-3">
                <div class="card shadow-xs mb-4 dme-skeleton-card">
                  <div class="card-body text-center">
                    <div class="skeleton-loader dme-skeleton-avatar mb-3"></div>
                    <div class="skeleton-loader dme-skeleton-line mb-2"></div>
                    <div class="skeleton-loader dme-skeleton-line short mb-2"></div>
                    <div class="skeleton-loader dme-skeleton-line"></div>
                  </div>
                </div>
                <div class="card shadow-xs dme-skeleton-card">
                  <div class="card-body">
                    <div class="skeleton-loader dme-skeleton-line mb-2"></div>
                    <div class="skeleton-loader dme-skeleton-line mb-2"></div>
                    <div class="skeleton-loader dme-skeleton-line"></div>
                  </div>
                </div>
              </div>
              <div class="col-md-9">
                <div class="card shadow-xs dme-skeleton-card">
                  <div class="card-body">
                    <div class="skeleton-loader dme-skeleton-line tall mb-3"></div>
                    <div class="skeleton-loader dme-skeleton-line mb-2"></div>
                    <div class="skeleton-loader dme-skeleton-line mb-2"></div>
                    <div class="skeleton-loader dme-skeleton-line"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Error State -->
            <div v-else-if="error" class="row mt-4">
              <div class="col-12">
                <div class="alert alert-danger shadow-sm dme-error" role="alert">
                  <div class="d-flex align-items-center mb-2">
                    <div class="dme-error-icon mr-2">
                      <i class="mdi mdi-alert-circle-outline"></i>
                    </div>
                    <div>
                      <h4 class="alert-heading mb-1">Erreur de chargement du DME</h4>
                      <p class="mb-0 small text-muted">Un problème est survenu lors de la récupération des données du
                        patient.</p>
                    </div>
                  </div>
                  <p class="mb-3">{{ error }}</p>
                  <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <button class="btn btn-outline-danger btn-sm mb-2 mb-sm-0" @click="fetchDme">
                      <i class="mdi mdi-refresh mr-1"></i> Réessayer
                    </button>
                    <button class="btn btn-outline-secondary btn-sm" @click="$router.push('/patients/list')">
                      <i class="mdi mdi-arrow-left mr-1"></i> Retour à la liste des patients
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Main Content -->
            <div v-else class="row mt-4 dme-layout">
              <!-- Sidebar: Info & IA -->
              <div class="col-md-3 dme-sidebar">
                <div class="card shadow-xs dme-patient-card mb-4">
                  <div class="card-body text-center">
                    <div class="dme-patient-label text-uppercase">ID patient</div>
                    <div class="avatar-box bg-success text-white mx-auto mb-2 dme-avatar">
                      {{ getInitials() }}
                    </div>
                    <h5 class="mb-1 font-weight-bold text-dark dme-patient-name">
                      {{ patient.lastname }} {{ patient.firstname }}
                    </h5>
                    <p class="small text-muted mb-0 dme-patient-ipp">
                      IPP : {{ patient.ipp || 'N/A' }}
                    </p>
                    <hr class="my-3">
                    <div class="text-left small dme-patient-meta">
                      <p class="mb-1">
                        <span class="dme-meta-label">Âge</span>
                        <span class="dme-meta-value">{{ patient.age || 'N/A' }} ans</span>
                      </p>
                      <p class="mb-1">
                        <span class="dme-meta-label">Sexe</span>
                        <span class="dme-meta-value">{{ patient.gender || 'N/A' }}</span>
                      </p>
                      <p class="mb-0 dme-allergy-alert text-danger" v-if="allergies.length > 0">
                        <i class="mdi mdi-alert-circle mr-1"></i>
                        <strong>{{ allergies.length }} alerte(s) allergie(s)</strong>
                      </p>
                      <p class="mb-0 text-muted" v-else>
                        <i class="mdi mdi-shield-check mr-1 text-success"></i>
                        <span>Aucune allergie déclarée</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div class="card shadow-xs dme-ai-card">
                  <div class="card-body p-3">
                    <!-- En-tête -->
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <div class="d-flex align-items-center">
                        <span class="dme-ai-badge mr-2"><i class="mdi mdi-brain"></i></span>
                        <span class="dme-ai-title text-uppercase">MedKey AI Analytics</span>
                      </div>
                      <!-- Bouton refresh discret -->
                      <button v-if="!isAiLoading" class="btn btn-xs btn-link p-0 text-warning" @click="fetchAiSummary"
                        title="Régénérer l'analyse">
                        <i class="mdi mdi-refresh"></i>
                      </button>
                    </div>

                    <!-- Niveau de risque -->
                    <div v-if="!isAiLoading && aiRiskLevel" class="mb-2">
                      <span class="badge badge-pill w-100 text-center py-1" :class="{
                        'badge-danger': aiRiskLevel === 'high',
                        'badge-warning': aiRiskLevel === 'medium',
                        'badge-success': aiRiskLevel === 'low',
                        'badge-secondary': aiRiskLevel === 'unknown'
                      }">
                        <i class="mdi mr-1" :class="{
                          'mdi-alert-circle': aiRiskLevel === 'high',
                          'mdi-alert': aiRiskLevel === 'medium',
                          'mdi-shield-check': aiRiskLevel === 'low',
                          'mdi-help-circle': aiRiskLevel === 'unknown'
                        }"></i>
                        Risque :
                        <strong v-if="aiRiskLevel === 'high'">Élevé</strong>
                        <strong v-else-if="aiRiskLevel === 'medium'">Modéré</strong>
                        <strong v-else-if="aiRiskLevel === 'low'">Faible</strong>
                        <strong v-else>Inconnu</strong>
                      </span>
                    </div>

                    <!-- Alertes critiques -->
                    <div v-if="!isAiLoading && aiAlerts.length > 0" class="mb-2">
                      <div v-for="(alert, i) in aiAlerts" :key="i" class="alert py-1 px-2 mb-1 small"
                        :class="'alert-' + alert.type" style="font-size:0.75rem;">
                        <i class="mdi mdi-alert-circle-outline mr-1"></i>{{ alert.message }}
                      </div>
                    </div>

                    <!-- Chargement -->
                    <div v-if="isAiLoading" class="text-center py-3">
                      <div class="spinner-border spinner-border-sm text-warning mb-1"></div>
                      <p class="small text-muted mb-0">Analyse en cours...</p>
                    </div>

                    <!-- Erreur -->
                    <div v-else-if="aiError" class="text-center py-2">
                      <i class="mdi mdi-wifi-off text-muted h4"></i>
                      <p class="small text-muted mb-2">Analyse indisponible</p>
                      <button class="btn btn-xs btn-outline-warning btn-block" @click="fetchAiSummary">
                        <i class="mdi mdi-refresh mr-1"></i> Réessayer
                      </button>
                    </div>

                    <!-- Résumé textuel -->
                    <div v-else>
                      <p class="small text-dark mb-2 dme-ai-text" style="font-style:italic; line-height:1.5;">
                        &laquo;&nbsp;{{ aiSummary }}&nbsp;&raquo;
                      </p>

                      <!-- Mini statistiques -->
                      <div v-if="aiStats" class="row no-gutters text-center mb-2">
                        <div class="col-4">
                          <div class="dme-ai-stat">
                            <span class="dme-ai-stat-value"
                              :class="aiStats.allergies_critical > 0 ? 'text-danger' : ''">
                              {{ aiStats.allergies_total || 0 }}
                            </span>
                            <span class="dme-ai-stat-label">Allergies</span>
                          </div>
                        </div>
                        <div class="col-4">
                          <div class="dme-ai-stat">
                            <span class="dme-ai-stat-value">{{ aiStats.antecedents_total || 0 }}</span>
                            <span class="dme-ai-stat-label">Antécédents</span>
                          </div>
                        </div>
                        <div class="col-4">
                          <div class="dme-ai-stat">
                            <span class="dme-ai-stat-value"
                              :class="aiStats.prescriptions_active > 0 ? 'text-info' : ''">
                              {{ aiStats.prescriptions_active || 0 }}
                            </span>
                            <span class="dme-ai-stat-label">Prescriptions</span>
                          </div>
                        </div>
                      </div>

                      <!-- Horodatage + bouton régénérer -->
                      <div class="d-flex justify-content-between align-items-center mt-2">
                        <small class="text-muted" v-if="aiGeneratedAt" style="font-size:0.65rem;">
                          <i class="mdi mdi-clock-outline mr-1"></i>{{ aiGeneratedAt }}
                        </small>
                        <button class="btn btn-xs btn-outline-warning rounded-pill ml-auto" @click="fetchAiSummary"
                          :disabled="isAiLoading" style="font-size:0.7rem;">
                          <i class="mdi mdi-refresh mr-1"></i> Régénérer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Main DME Content -->
              <div class="col-md-9 dme-main">
                <div class="card p-0 border-0 shadow-none">
                  <ul class="nav nav-pills custom-tabs mb-3 dme-tabs" role="tablist">
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'identity' }"
                        @click.prevent="currentTab = 'identity'" href="#">
                        <i class="mdi mdi-account mr-1"></i> Identité
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'atcd' }"
                        @click.prevent="currentTab = 'atcd'" href="#">
                        <i class="mdi mdi-history mr-1"></i> Antécédents
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'allergies' }"
                        @click.prevent="currentTab = 'allergies'" href="#">
                        <i class="mdi mdi-alert-circle mr-1"></i> Allergies
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'vaccinations' }"
                        @click.prevent="currentTab = 'vaccinations'" href="#">
                        <i class="mdi mdi-needle mr-1"></i> Vaccinations
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'consultations' }"
                        @click.prevent="currentTab = 'consultations'" href="#">
                        <i class="mdi mdi-stethoscope mr-1"></i> Consultations
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'exams' }"
                        @click.prevent="currentTab = 'exams'" href="#">
                        <i class="mdi mdi-microscope mr-1"></i> Examens
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'prescriptions' }"
                        @click.prevent="currentTab = 'prescriptions'" href="#">
                        <i class="mdi mdi-pill mr-1"></i> Prescriptions
                      </a>
                    </li>
                    <li class="nav-item">
                      <a class="nav-link" :class="{ active: currentTab === 'documents' }"
                        @click.prevent="currentTab = 'documents'" href="#">
                        <i class="mdi mdi-file-document mr-1"></i> Documents
                      </a>
                    </li>
                  </ul>

                  <div class="tab-content timeline-body p-3 border rounded bg-white dme-tab-content"
                    style="min-height: 500px;">
                    <!-- Identité -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'identity' }"
                      v-show="currentTab === 'identity'">
                      <div class="row">
                        <div class="col-md-6">
                          <h5 class="mb-3 dme-section-title">
                            <i class="mdi mdi-account-details mr-1"></i> Informations personnelles
                          </h5>
                          <table class="table table-borderless dme-info-table">
                            <tr>
                              <td class="dme-info-label">Nom</td>
                              <td class="dme-info-value">{{ patient.lastname || 'N/A' }}</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">Prénom(s)</td>
                              <td class="dme-info-value">{{ patient.firstname || 'N/A' }}</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">Date de naissance</td>
                              <td class="dme-info-value">{{ format_date(patient.date_birth) }}</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">Âge</td>
                              <td class="dme-info-value">{{ patient.age || 'N/A' }} ans</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">Sexe</td>
                              <td class="dme-info-value">{{ patient.gender || 'N/A' }}</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">IPP</td>
                              <td class="dme-info-value">{{ patient.ipp || 'N/A' }}</td>
                            </tr>
                          </table>
                        </div>
                        <div class="col-md-6">
                          <h5 class="mb-3 dme-section-title">
                            <i class="mdi mdi-phone mr-1"></i> Coordonnées
                          </h5>
                          <table class="table table-borderless dme-info-table">
                            <tr>
                              <td class="dme-info-label">Téléphone</td>
                              <td class="dme-info-value">{{ patient.phone || 'N/A' }}</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">Email</td>
                              <td class="dme-info-value">{{ patient.email || 'N/A' }}</td>
                            </tr>
                            <tr>
                              <td class="dme-info-label">Contact urgence</td>
                              <td class="dme-info-value">{{ patient.emergency_contac || 'N/A' }}</td>
                            </tr>
                          </table>
                        </div>
                      </div>

                      <!-- Section des constantes -->
                      <div class="row mt-4">
                        <div class="col-12">
                          <h5 class="mb-3 dme-section-title">
                            <i class="mdi mdi-heart-pulse mr-1"></i> Historique des constantes
                          </h5>
                          <div class="table-responsive">
                            <table class="table table-sm table-bordered">
                              <thead class="bg-light">
                                <tr>
                                  <th>Date</th>
                                  <th v-for="name in uniqueMeasurementNames" :key="name">{{ name }}</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr v-for="date in uniqueMeasurementDates" :key="date">
                                  <td>{{ date }}</td>
                                  <td v-for="name in uniqueMeasurementNames" :key="name">
                                    {{ getMeasurementValue(date, name) }}
                                  </td>
                                </tr>
                                <tr v-if="measurements.length === 0">
                                  <td :colspan="uniqueMeasurementNames.length + 1" class="text-center text-muted py-4">
                                    Aucune constante enregistrée
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Antécédents -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'atcd' }"
                      v-show="currentTab === 'atcd'">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5><i class="mdi mdi-history"></i> Antécédents médicaux</h5>
                        <button class="btn btn-sm btn-success" @click="openAntecedentModal()"
                          :disabled="isSavingAntecedent || isDeletingAntecedent">
                          <span v-if="isSavingAntecedent" class="spinner-border spinner-border-sm mr-1"></span>
                          <i v-else class="mdi mdi-plus"></i> Ajouter
                        </button>
                      </div>
                      <div class="table-responsive">
                        <table class="table table-striped table-sm">
                          <thead>
                            <tr class="bg-light text-dark font-weight-bold">
                              <th>Type</th>
                              <th>Description</th>
                              <th>CIM-10</th>
                              <th>Date début</th>
                              <th>Date fin</th>
                              <th>Statut</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="atcd in antecedents" :key="atcd.id">
                              <td><span class="badge badge-info">{{ atcd.type || 'N/A' }}</span></td>
                              <td>{{ atcd.name || 'N/A' }}</td>
                              <td><code>{{ atcd.cim10_code || 'N/A' }}</code></td>
                              <td>{{ format_date(atcd.start_date) }}</td>
                              <td>{{ format_date(atcd.end_date) }}</td>
                              <td>
                                <span class="badge" :class="atcd.is_cured ? 'badge-success' : 'badge-warning'">
                                  {{ atcd.is_cured ? 'Guéri' : 'Chronique' }}
                                </span>
                              </td>
                              <td>
                                <button class="btn btn-xs text-white" @click.stop="editAntecedent(atcd)"
                                  :disabled="isSavingAntecedent || isDeletingAntecedent || editingAntecedentId === atcd.id"
                                  style="background-color: var(--clr-main);">
                                  <span v-if="editingAntecedentId === atcd.id"
                                    class="spinner-border spinner-border-sm mr-1"></span>
                                  <i v-else class="mdi mdi-pencil"></i>
                                </button>
                                <button class="btn btn-xs btn-danger ml-1" @click.stop="deleteAntecedent(atcd.id)"
                                  :disabled="isSavingAntecedent || isDeletingAntecedent || editingAntecedentId === atcd.id">
                                  <span v-if="isDeletingAntecedent && editingAntecedentId === atcd.id"
                                    class="spinner-border spinner-border-sm mr-1"></span>
                                  <i v-else class="mdi mdi-delete"></i>
                                </button>
                              </td>
                            </tr>
                            <tr v-if="antecedents.length === 0">
                              <td colspan="7" class="text-center text-muted py-4">
                                <i class="mdi mdi-information-outline h3"></i>
                                <p>Aucun antécédent enregistré</p>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- Allergies -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'allergies' }"
                      v-show="currentTab === 'allergies'">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5><i class="mdi mdi-alert-circle"></i> Allergies et intolérances</h5>
                        <button class="btn btn-sm btn-success" @click="openAllergieModal()">
                          <i class="mdi mdi-plus"></i> Ajouter
                        </button>
                      </div>
                      <div class="row">
                        <div v-for="all in allergies" :key="all.id" class="col-md-6 mb-3">
                          <div class="card" :style="getSeverityStyle(all.severity)">
                            <div class="card-body">
                              <div class="d-flex justify-content-between align-items-start">
                                <div>
                                  <h6 class="mb-1 font-weight-bold">{{ all.name || 'N/A' }}</h6>
                                  <p class="mb-1 small">
                                    <span class="badge badge-secondary">{{ all.type || 'N/A' }}</span>
                                    <span class="badge ml-1" :class="getSeverityBadgeClass(all.severity)">
                                      {{ all.severity || 'N/A' }}
                                    </span>
                                  </p>
                                  <p class="mb-1 small text-muted" v-if="all.reactions">
                                    <b>Réactions:</b> {{ all.reactions }}
                                  </p>
                                  <p class="mb-0 small text-muted">
                                    <b>Découverte:</b> {{ format_date(all.discovery_date) }}
                                  </p>
                                </div>
                                <div class="d-flex flex-column gap-2">
                                  <button class="btn btn-xs text-white mb-2" @click.stop="editAllergie(all)"
                                    style="background-color: var(--clr-main);width: 45px; height: 38px;">
                                    <i class="mdi mdi-pencil"></i>
                                  </button>
                                  <button class="btn btn-xs btn-danger" @click.stop="deleteAllergie(all.id)">
                                    <i class="mdi mdi-delete"></i>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div v-if="allergies.length === 0" class="col-12 text-center text-muted py-5">
                          <i class="mdi mdi-information-outline h3"></i>
                          <p>Aucune allergie enregistrée</p>
                        </div>
                      </div>
                    </div>

                    <!-- Vaccinations -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'vaccinations' }"
                      v-show="currentTab === 'vaccinations'">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5><i class="mdi mdi-needle"></i> Vaccinations</h5>
                        <button class="btn btn-sm btn-success" @click="openVaccinationModal()">
                          <i class="mdi mdi-plus"></i> Ajouter
                        </button>
                      </div>
                      <div class="table-responsive">
                        <table class="table table-striped table-sm">
                          <thead>
                            <tr class="bg-light text-dark font-weight-bold">
                              <th>Vaccin</th>
                              <th>Code</th>
                              <th>Date</th>
                              <th>Lot</th>
                              <th>Voie</th>
                              <th>Prochaine dose</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="vacc in vaccinations" :key="vacc.id">
                              <td>{{ vacc.vaccine_name || 'N/A' }}</td>
                              <td><code>{{ vacc.vaccine_code || 'N/A' }}</code></td>
                              <td>{{ format_date(vacc.vaccination_date) }}</td>
                              <td>{{ vacc.batch_number || 'N/A' }}</td>
                              <td>{{ vacc.administration_route || 'N/A' }}</td>
                              <td>{{ format_date(vacc.next_dose_date) }}</td>
                              <td>
                                <button class="btn btn-xs text-white" @click="editVaccination(vacc)"
                                  style="background-color: var(--clr-main);">
                                  <i class="mdi mdi-pencil"></i>
                                </button>
                                <button class="btn btn-xs btn-danger" @click="deleteVaccination(vacc.id)">
                                  <i class="mdi mdi-delete"></i>
                                </button>
                              </td>
                            </tr>
                            <tr v-if="vaccinations.length === 0">
                              <td colspan="7" class="text-center text-muted py-4">
                                <i class="mdi mdi-information-outline h3"></i>
                                <p>Aucune vaccination enregistrée</p>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- Consultations (Observations SOAP et Historique des services) -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'consultations' }"
                      v-show="currentTab === 'consultations'">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5><i class="mdi mdi-stethoscope"></i> Historique des consultations</h5>
                        <button class="btn btn-sm btn-success" @click="openObservationModal()">
                          <i class="mdi mdi-plus"></i> Nouvelle observation (SOAP)
                        </button>
                      </div>

                      <!-- Liste unifiée : Observations SOAP + Historique Services -->
                      <div class="timeline-list">
                        <!-- 3. Timeline unifiée triée par date -->
                        <div v-for="(item, idx) in unifiedTimeline" :key="'timeline-' + idx">

                          <!-- Case: Consultation Service -->
                          <div v-if="item.dme_type === 'consultation'" class="card mb-3 border-left-success">
                            <div class="card-body">
                              <div class="d-flex justify-content-between align-items-center mb-2">
                                <div>
                                  <span class="badge badge-info mr-2">Consultation Service</span>
                                  <span class="badge badge-secondary">{{ format_date(item.created_at) }}</span>
                                </div>
                                <small class="text-muted" v-if="item.service_name">Service : <b>{{ item.service_name
                                    }}</b></small>
                              </div>
                              <div class="row">
                                <div class="col-md-12 mb-2" v-if="item.reason"><small class="text-muted"><b>Motif
                                      :</b></small>
                                  <p class="mb-0"><strong>{{ item.reason }}</strong></p>
                                </div>
                                <div class="col-md-6 mb-2" v-if="item.complaint"><small
                                    class="text-muted"><b>Interrogatoire :</b></small>
                                  <p class="mb-0">{{ item.complaint }}</p>
                                </div>
                                <div class="col-md-6 mb-2" v-if="item.exam"><small class="text-muted"><b>Examen Physique
                                      :</b></small>
                                  <p class="mb-0">{{ item.exam }}</p>
                                </div>
                                <div class="col-md-12 mb-2" v-if="item.summary"><small class="text-muted"><b>Conclusions
                                      :</b></small>
                                  <p class="mb-0 italic">{{ item.summary }}</p>
                                </div>
                              </div>
                              <div class="mt-2 text-muted small" v-if="item.doctor_lastname">Docteur : {{
                                item.doctor_firstname }} {{ item.doctor_lastname }}</div>
                            </div>
                          </div>

                          <!-- Case: Observation SOAP -->
                          <div v-if="item.dme_type === 'observation'" class="card mb-3 border-left-primary">
                            <div class="card-body">
                              <div class="d-flex justify-content-between align-items-center mb-2">
                                <div>
                                  <span class="badge badge-primary mr-2">Observation SOAP</span>
                                  <span class="badge badge-success">{{ format_date(item.date) }}</span>
                                </div>
                              </div>
                              <div class="row mb-2 bg-light p-2 rounded mx-0 small">
                                <div class="col-md-3">TA: {{ item.blood_pressure || '-' }}</div>
                                <div class="col-md-3">FC: {{ item.heart_rate || '-' }} bpm</div>
                                <div class="col-md-3">Temp: {{ item.temperature || '-' }}°C</div>
                                <div class="col-md-3">SpO2: {{ item.oxygen_saturation || '-' }}%</div>
                              </div>
                              <div class="row mt-2">
                                <div class="col-md-6 mb-1"><small class="text-muted">S:</small>
                                  <p class="mb-0 small">{{ item.subjective || '-' }}</p>
                                </div>
                                <div class="col-md-6 mb-1"><small class="text-muted">O:</small>
                                  <p class="mb-0 small">{{ item.objective || '-' }}</p>
                                </div>
                                <div class="col-md-6 mb-1"><small class="text-muted">A:</small>
                                  <p class="mb-0 small">{{ item.assessment || '-' }}</p>
                                </div>
                                <div class="col-md-6 mb-1"><small class="text-muted">P:</small>
                                  <p class="mb-0 small">{{ item.plan || '-' }}</p>
                                </div>
                              </div>
                              <div class="mt-2">
                                <button class="btn btn-xs text-white mr-1" @click="editObservation(item)"
                                  style="background-color: var(--clr-main);"><i class="mdi mdi-pencil"></i></button>
                                <button class="btn btn-xs btn-danger" @click="deleteObservation(item.id)"><i
                                    class="mdi mdi-delete"></i></button>
                              </div>
                            </div>
                          </div>

                          <!-- Case: Specialized Record -->
                          <div v-if="item.dme_type === 'specialized'" class="card mb-3 border-left-warning shadow-sm">
                            <div class="card-body">
                              <div class="d-flex justify-content-between align-items-center mb-2">
                                <div>
                                  <span class="badge badge-warning mr-2"><i class="mdi"
                                      :class="getRecordIcon(item.record_type)"></i> {{ item.record_type }}</span>
                                  <span class="badge badge-secondary">{{ format_date(item.created_at) }}</span>
                                </div>
                                <small class="text-muted" v-if="item.service_name">Service : <b>{{ item.service_name
                                    }}</b></small>
                              </div>
                              <div class="row">
                                <div class="col-md-12 mb-2" v-if="item.reason"><small class="text-muted"><b>Motif
                                      :</b></small>
                                  <p class="mb-0"><strong>{{ item.reason }}</strong></p>
                                </div>
                                <div class="col-md-12 mb-2" v-if="item.act_code">
                                  <span class="badge badge-light border">Acte : {{ item.act_code }}</span>
                                  <span class="badge badge-success ml-2" v-if="item.result">Résultat : {{ item.result
                                    }}</span>
                                </div>
                                <div class="col-md-12 mb-2" v-if="item.record_type === 'Laboratoire' && item.value">
                                  <div class="bg-light p-2 rounded border small">
                                    <span class="mr-3"><b>Param :</b> {{ item.param }}</span>
                                    <span class="mr-3"><b>Val :</b> <span class="text-primary font-weight-bold">{{
                                        item.value }}</span> {{ item.unit }}</span>
                                    <span v-if="item.ref_value"><b>Réf :</b> {{ item.ref_value }}</span>
                                  </div>
                                </div>
                                <div class="col-md-12 mb-2" v-if="item.summary"><small
                                    class="text-muted"><b>Compte-rendu :</b></small>
                                  <div class="p-2 bg-light rounded border-left small" style="white-space: pre-line;">{{
                                    item.summary }}</div>
                                </div>
                              </div>
                              <div class="mt-2 d-flex justify-content-between align-items-center">
                                <small class="text-muted" v-if="item.doctor_lastname">Réalisé par : {{
                                  item.doctor_firstname }} {{ item.doctor_lastname }}</small>
                                <div v-if="item.pictures" class="text-primary small" style="cursor: pointer;"
                                  @click="viewRecordImage(item)"><i class="mdi mdi-image"></i> Image</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div v-if="unifiedTimeline.length === 0" class="text-center py-5 text-muted">
                          <i class="mdi mdi-information-outline h1 opacity-50"></i>
                          <p>Aucune consultation, observation ou compte-rendu enregistré</p>
                        </div>
                      </div>
                    </div>

                    <!-- Examens (Actes Médicaux) -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'exams' }"
                      v-show="currentTab === 'exams'">
                      <h5 class="mb-3"><i class="mdi mdi-microscope"></i> Examens et Actes médicaux</h5>
                      <div class="table-responsive">
                        <table class="table table-striped table-sm">
                          <thead>
                            <tr class="bg-light text-dark font-weight-bold">
                              <th>Date</th>
                              <th>Examen / Acte</th>
                              <th>Statut</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="exam in exams" :key="exam.id">
                              <td>{{ format_date(exam.created_at) }}</td>
                              <td><b>{{ exam.act_name || 'Acte sans nom' }}</b></td>
                              <td>
                                <span class="badge" :class="exam.paid ? 'badge-success' : 'badge-warning'">
                                  {{ exam.paid ? 'Payé' : 'En attente de paiement' }}
                                </span>
                              </td>
                            </tr>
                            <tr v-if="exams.length === 0">
                              <td colspan="3" class="text-center text-muted py-4">Aucun examen ou acte enregistré</td>
                            </tr>
                          </tbody>
                        </table>

                        <!-- Résultats des examens (Comptes-rendus spécialisés) -->
                        <div class="mt-4" v-if="labAndImagingRecords.length > 0">
                          <h6 class="mb-3"><i class="mdi mdi-file-document-outline"></i> Résultats détaillés</h6>
                          <div v-for="res in labAndImagingRecords" :key="'res-' + res.id"
                            class="card mb-2 border shadow-sm">
                            <div class="card-body p-2">
                              <div class="d-flex justify-content-between small">
                                <b>{{ res.record_type }} : {{ res.act_code }}</b>
                                <span class="text-muted">{{ format_date(res.created_at) }}</span>
                              </div>
                              <div class="mt-1 small">
                                <div v-if="res.value"><b>Résultat :</b> <span class="text-primary">{{ res.value
                                    }}</span> {{ res.unit }}</div>
                                <div v-if="res.summary" class="mt-1 text-muted">{{ res.summary }}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Prescriptions -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'prescriptions' }"
                      v-show="currentTab === 'prescriptions'">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5><i class="mdi mdi-pill"></i> Prescriptions médicamenteuses</h5>
                        <button class="btn btn-sm btn-success" @click="openPrescriptionModal()">
                          <i class="mdi mdi-plus"></i> Nouvelle prescription
                        </button>
                      </div>
                      <div class="card-list">
                        <div v-for="presc in prescriptions" :key="presc.id" class="card mb-3 border-left-success">
                          <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <h6 class="mb-1">
                                  Prescription du {{ format_date(presc.created_at) }}
                                  <span class="badge ml-2"
                                    :class="presc.status === 'active' ? 'badge-success' : 'badge-secondary'">
                                    {{ presc.status || 'Active' }}
                                  </span>
                                </h6>
                                <p v-if="presc.note" class="mb-1 small mt-2"><b>Note:</b> {{ presc.note }}</p>
                              </div>
                            </div>
                            <div class="mt-2" v-if="presc.items && presc.items.length > 0">
                              <small><b>Médicaments prescrits:</b></small>
                              <ul class="mb-0 small">
                                <li v-for="item in presc.items" :key="item.id">
                                  {{ item.name }} {{ item.dosage ? '(' + item.dosage + ')' : '' }} - {{ item.quantity }}
                                  {{ item.unit || '' }}
                                  <span v-if="item.frequency"> ({{ item.frequency }})</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                        <div v-if="prescriptions.length === 0" class="text-center py-5 text-muted">
                          <i class="mdi mdi-information-outline h3"></i>
                          <p>Aucune prescription enregistrée</p>
                        </div>
                      </div>
                    </div>

                    <!-- Documents -->
                    <div class="tab-pane fade" :class="{ 'show active': currentTab === 'documents' }"
                      v-show="currentTab === 'documents'">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5><i class="mdi mdi-file-document"></i> Documents attachés</h5>
                        <button class="btn btn-sm btn-success" @click="openDocumentModal()">
                          <i class="mdi mdi-plus"></i> Ajouter
                        </button>
                      </div>
                      <div class="row">
                        <div v-for="doc in documents" :key="doc.id" class="col-md-6 mb-3">
                          <div class="card">
                            <div class="card-body">
                              <div class="d-flex justify-content-between align-items-start">
                                <div class="flex-grow-1">
                                  <h6 class="mb-1">
                                    <i class="mdi" :class="getDocumentIcon(doc.type)"></i>
                                    {{ doc.title }}
                                  </h6>
                                  <p class="mb-1 small text-muted">
                                    <span class="badge badge-secondary">{{ getDocumentTypeLabel(doc.type) }}</span>
                                    <span class="ml-2">{{ format_date(doc.document_date) }}</span>
                                  </p>
                                  <p v-if="doc.description" class="mb-1 small">{{ doc.description }}</p>
                                  <small class="text-muted">
                                    <i class="mdi mdi-file"></i> {{ doc.file_name }}
                                    <span v-if="doc.file_size">({{ formatFileSize(doc.file_size) }})</span>
                                  </small>
                                </div>
                                <div>
                                  <button class="btn btn-xs text-white" @click="downloadDocument(doc.id)"
                                    style="background-color: var(--clr-main);">
                                    <i class="mdi mdi-download"></i>
                                  </button>
                                  <button class="btn btn-xs btn-danger" @click="deleteDocument(doc.id)">
                                    <i class="mdi mdi-delete"></i>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div v-if="documents.length === 0" class="col-12 text-center py-5 text-muted">
                          <i class="mdi mdi-information-outline h3"></i>
                          <p>Aucun document attaché</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals pour les formulaires -->
    <!-- Modal Antécédent (100 % Vue, sans Bootstrap/jQuery) -->
    <div v-show="showAntecedentModal" class="dme-antec-modal-overlay" @click.self="closeAntecedentModal">
      <div class="dme-antec-modal-box" role="dialog" @click.stop>
        <div class="dme-antec-modal-header">
          <h5 class="dme-antec-modal-title">
            {{ editingAntecedent ? 'Modifier' : 'Ajouter' }} un antécédent
          </h5>
          <button type="button" class="dme-antec-modal-close text-white" @click="closeAntecedentModal"
            :disabled="isSavingAntecedent">
            <span>&times;</span>
          </button>
        </div>
        <div class="dme-antec-modal-body">
          <form @submit.prevent="saveAntecedent">
            <div class="form-group">
              <label>Type <span class="text-danger">*</span></label>
              <select class="form-control" v-model="antecedentForm.type" required>
                <option value="">Sélectionner</option>
                <option value="médical">Médical</option>
                <option value="chirurgical">Chirurgical</option>
                <option value="familial">Familial</option>
              </select>
            </div>
            <div class="form-group">
              <label>Nom/Description <span class="text-danger">*</span></label>
              <input type="text" class="form-control" v-model="antecedentForm.name" required>
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Code CIM-10</label>
                  <div class="input-group">
                    <input type="text" class="form-control" v-model="antecedentForm.cim10_code" @input="searchCim10"
                      placeholder="Rechercher...">
                    <div class="input-group-append">
                      <button class="btn btn-outline-secondary" type="button"
                        @click="showCim10Search = !showCim10Search">
                        <i class="mdi mdi-magnify"></i>
                      </button>
                    </div>
                  </div>
                  <div v-if="showCim10Search && cim10Results.length > 0" class="list-group mt-2"
                    style="max-height: 200px; overflow-y: auto;">
                    <a v-for="item in cim10Results" :key="item.code" class="list-group-item list-group-item-action"
                      @click="selectCim10(item)">
                      <strong>{{ item.code }}</strong> - {{ item.label }}
                    </a>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="form-group">
                  <label>Statut</label>
                  <select class="form-control" v-model="antecedentForm.is_cured" :disabled="!!antecedentForm.end_date">
                    <option :value="false">Chronique</option>
                    <option :value="true">Guéri</option>
                  </select>
                  <small v-if="antecedentForm.end_date" class="text-muted">
                    <i class="mdi mdi-information"></i> Le statut est automatiquement défini sur "Guéri" car une date de
                    fin est renseignée.
                  </small>
                </div>
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Date de début</label>
                  <input type="date" class="form-control" v-model="antecedentForm.start_date">
                </div>
              </div>
              <div class="col-md-6">
                <div class="form-group">
                  <label>Date de fin</label>
                  <input type="date" class="form-control" v-model="antecedentForm.end_date"
                    @change="handleEndDateChange">
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Description complémentaire</label>
              <textarea class="form-control" rows="3" v-model="antecedentForm.description"></textarea>
            </div>
            <div class="dme-antec-modal-footer">
              <button type="button" class="btn btn-danger" @click="closeAntecedentModal"
                :disabled="isSavingAntecedent">Annuler</button>
              <button type="submit" class="btn btn-success" :disabled="isSavingAntecedent">
                <span v-if="isSavingAntecedent" class="spinner-border spinner-border-sm mr-1"></span>
                {{ editingAntecedent ? 'Modifier' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Allergie (Vue) -->
    <div v-show="showAllergieModal" class="dme-antec-modal-overlay" @click.self="closeAllergieModal">
      <div class="dme-antec-modal-box dme-modal-allergie" role="dialog" @click.stop>
        <div class="dme-antec-modal-header bg-danger">
          <h5 class="dme-antec-modal-title">{{ editingAllergie ? 'Modifier' : 'Ajouter' }} une allergie</h5>
          <button type="button" class="dme-antec-modal-close text-white" @click="closeAllergieModal"
            :disabled="isSaving">&times;</button>
        </div>
        <div class="dme-antec-modal-body">
          <form @submit.prevent="saveAllergie">
            <div class="form-group">
              <label>Substance/Allergène <span class="text-danger">*</span></label>
              <input type="text" class="form-control" v-model="allergieForm.name" required>
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Type <span class="text-danger">*</span></label>
                  <select class="form-control" v-model="allergieForm.type" required>
                    <option value="">Sélectionner</option>
                    <option value="médicament">Médicament</option>
                    <option value="aliment">Aliment</option>
                    <option value="environnemental">Environnemental</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>
              <div class="col-md-6">
                <div class="form-group">
                  <label>Niveau de gravité <span class="text-danger">*</span></label>
                  <select class="form-control" v-model="allergieForm.severity" required>
                    <option value="">Sélectionner</option>
                    <option value="léger">Léger</option>
                    <option value="modéré">Modéré</option>
                    <option value="sévère">Sévère</option>
                    <option value="anaphylaxie">Anaphylaxie</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Date de découverte</label>
              <input type="date" class="form-control" v-model="allergieForm.discovery_date">
            </div>
            <div class="form-group">
              <label>Réactions observées</label>
              <textarea class="form-control" rows="3" v-model="allergieForm.reactions"
                placeholder="Décrire les réactions observées..."></textarea>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" rows="2" v-model="allergieForm.description"></textarea>
            </div>
            <div class="dme-antec-modal-footer">
              <button type="button" class="btn btn-danger" @click="closeAllergieModal"
                :disabled="isSaving">Annuler</button>
              <button type="submit" class="btn btn-success" :disabled="isSaving">
                <span v-if="isSaving" class="spinner-border spinner-border-sm mr-1"></span>
                {{ editingAllergie ? 'Modifier' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Observation SOAP (Vue) -->
    <div v-show="showObservationModal" class="dme-antec-modal-overlay" @click.self="closeObservationModal">
      <div class="dme-antec-modal-box dme-modal-xl" role="dialog" @click.stop>
        <div class="dme-antec-modal-header">
          <h5 class="dme-antec-modal-title">
            <i class="mdi mdi-stethoscope mr-2"></i>
            {{ editingObservation ? 'Modifier' : 'Nouvelle' }} observation clinique (SOAP)
          </h5>
          <button type="button" class="dme-antec-modal-close text-white" @click="closeObservationModal"
            :disabled="isSaving">&times;</button>
        </div>
        <div class="dme-antec-modal-body">
          <form @submit.prevent="saveObservation">
            <!-- Constantes vitales -->
            <fieldset class="form-group border px-3 py-3 mb-4 bg-light">
              <legend class="w-auto px-3">
                <b style="font-size: 12px; color: var(--clr-main);">
                  <i class="mdi mdi-heart-pulse mr-1"></i> CONSTANTES VITALES
                </b>
              </legend>
              <div class="row">
                <div class="col-md-3">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">Tension artérielle (mmHg)</label>
                    <input type="text" class="form-control form-control-sm" v-model="observationForm.blood_pressure"
                      placeholder="ex: 120/80">
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">Fréquence cardiaque (bpm)</label>
                    <input type="number" class="form-control form-control-sm" v-model="observationForm.heart_rate"
                      min="0" max="300" placeholder="ex: 72">
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">Température (°C)</label>
                    <input type="number" class="form-control form-control-sm" v-model="observationForm.temperature"
                      step="0.1" min="30" max="45" placeholder="ex: 37.0">
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">SpO2 (%)</label>
                    <input type="number" class="form-control form-control-sm"
                      v-model="observationForm.oxygen_saturation" min="0" max="100" placeholder="ex: 98">
                  </div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-3">
                  <div class="form-group mb-0">
                    <label class="small font-weight-bold">Fréquence respiratoire (cpm)</label>
                    <input type="number" class="form-control form-control-sm" v-model="observationForm.respiratory_rate"
                      min="0" max="100" placeholder="ex: 16">
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-group mb-0">
                    <label class="small font-weight-bold">Poids (kg)</label>
                    <input type="number" class="form-control form-control-sm" v-model="observationForm.weight"
                      step="0.1" min="0" max="500" placeholder="ex: 70.5">
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-group mb-0">
                    <label class="small font-weight-bold">Taille (cm)</label>
                    <input type="number" class="form-control form-control-sm" v-model="observationForm.height"
                      step="0.1" min="0" max="300" placeholder="ex: 175">
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="form-group mb-0">
                    <label class="small font-weight-bold">Date d'observation <span class="text-danger">*</span></label>
                    <input type="datetime-local" class="form-control form-control-sm"
                      v-model="observationForm.observation_date" required>
                  </div>
                </div>
              </div>
            </fieldset>

            <!-- SOAP Format -->
            <div class="row">
              <div class="col-md-6">
                <fieldset class="form-group border px-3 py-3 mb-3" style="border-left: 4px solid #007bff !important;">
                  <legend class="w-auto px-2">
                    <b style="font-size: 12px; color: #007bff;">
                      <i class="mdi mdi-account-voice mr-1"></i> S - SUBJECTIF
                    </b>
                  </legend>
                  <div class="form-group mb-0">
                    <label class="small">Motif de consultation, symptômes rapportés par le patient</label>
                    <textarea class="form-control" rows="4" v-model="observationForm.subjective"
                      placeholder="Plaintes du patient, symptômes rapportés, antécédents de la maladie actuelle..."></textarea>
                  </div>
                </fieldset>
              </div>
              <div class="col-md-6">
                <fieldset class="form-group border px-3 py-3 mb-3" style="border-left: 4px solid #28a745 !important;">
                  <legend class="w-auto px-2">
                    <b style="font-size: 12px; color: #28a745;">
                      <i class="mdi mdi-eye mr-1"></i> O - OBJECTIF
                    </b>
                  </legend>
                  <div class="form-group mb-0">
                    <label class="small">Examen clinique, constatations objectives</label>
                    <textarea class="form-control" rows="4" v-model="observationForm.objective"
                      placeholder="Constantes vitales, examen physique, signes cliniques observés..."></textarea>
                  </div>
                </fieldset>
              </div>
            </div>

            <div class="row">
              <div class="col-md-6">
                <fieldset class="form-group border px-3 py-3 mb-3" style="border-left: 4px solid #ffc107 !important;">
                  <legend class="w-auto px-2">
                    <b style="font-size: 12px; color: #ffc107;">
                      <i class="mdi mdi-brain mr-1"></i> A - ANALYSE
                    </b>
                  </legend>
                  <div class="form-group mb-0">
                    <label class="small">Diagnostic(s) posé(s), analyse clinique</label>
                    <textarea class="form-control" rows="4" v-model="observationForm.assessment"
                      placeholder="Diagnostic(s) posé(s), analyse clinique, interprétation des résultats..."></textarea>
                  </div>
                </fieldset>
              </div>
              <div class="col-md-6">
                <fieldset class="form-group border px-3 py-3 mb-3" style="border-left: 4px solid #dc3545 !important;">
                  <legend class="w-auto px-2">
                    <b style="font-size: 12px; color: #dc3545;">
                      <i class="mdi mdi-clipboard-text mr-1"></i> P - PLAN
                    </b>
                  </legend>
                  <div class="form-group mb-0">
                    <label class="small">Plan de traitement, examens complémentaires, suivi</label>
                    <textarea class="form-control" rows="4" v-model="observationForm.plan"
                      placeholder="Plan de traitement, examens complémentaires à prescrire, suivi recommandé..."></textarea>
                  </div>
                </fieldset>
              </div>
            </div>

            <div class="dme-antec-modal-footer">
              <button type="button" class="btn btn-danger btn-sm" @click="closeObservationModal" :disabled="isSaving">
                <i class="mdi mdi-close mr-1"></i> Annuler
              </button>
              <button type="submit" class="btn btn-sm text-white" :disabled="isSaving"
                style="background-color: var(--clr-main);">
                <span v-if="isSaving" class="spinner-border spinner-border-sm mr-1"></span>
                <i v-else class="mdi mdi-content-save mr-1"></i>
                {{ editingObservation ? 'Modifier' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Vaccination (Vue) -->
    <div v-show="showVaccinationModal" class="dme-antec-modal-overlay" @click.self="closeVaccinationModal">
      <div class="dme-antec-modal-box" role="dialog" @click.stop>
        <div class="dme-antec-modal-header dme-modal-info">
          <h5 class="dme-antec-modal-title">{{ editingVaccination ? 'Modifier' : 'Ajouter' }} une vaccination</h5>
          <button type="button" class="dme-antec-modal-close text-white" @click="closeVaccinationModal"
            :disabled="isSaving">&times;</button>
        </div>
        <div class="dme-antec-modal-body">
          <form @submit.prevent="saveVaccination">
            <div class="form-group">
              <label>Nom du vaccin <span class="text-danger">*</span></label>
              <input type="text" class="form-control" v-model="vaccinationForm.vaccine_name" required>
            </div>
            <div class="form-group">
              <label>Code du vaccin</label>
              <input type="text" class="form-control" v-model="vaccinationForm.vaccine_code"
                placeholder="ex: BCG, DTP, etc.">
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Date de vaccination <span class="text-danger">*</span></label>
                  <input type="date" class="form-control" v-model="vaccinationForm.vaccination_date" required>
                </div>
              </div>
              <div class="col-md-6">
                <div class="form-group">
                  <label>Numéro de lot</label>
                  <input type="text" class="form-control" v-model="vaccinationForm.batch_number">
                </div>
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Voie d'administration</label>
                  <input type="text" class="form-control" v-model="vaccinationForm.administration_route"
                    placeholder="ex: IM, SC, etc.">
                </div>
              </div>
              <div class="col-md-6">
                <div class="form-group">
                  <label>Site d'injection</label>
                  <input type="text" class="form-control" v-model="vaccinationForm.site"
                    placeholder="ex: Bras gauche, etc.">
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Date de la prochaine dose</label>
              <input type="date" class="form-control" v-model="vaccinationForm.next_dose_date">
            </div>
            <div class="form-group">
              <label>Notes</label>
              <textarea class="form-control" rows="2" v-model="vaccinationForm.notes"></textarea>
            </div>
            <div class="dme-antec-modal-footer">
              <button type="button" class="btn btn-danger" @click="closeVaccinationModal"
                :disabled="isSaving">Annuler</button>
              <button type="submit" class="btn btn-success" :disabled="isSaving">
                <span v-if="isSaving" class="spinner-border spinner-border-sm mr-1"></span>
                {{ editingVaccination ? 'Modifier' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Prescription (Vue) -->
    <div v-show="showPrescriptionModal" class="dme-antec-modal-overlay" @click.self="closePrescriptionModal">
      <div class="dme-antec-modal-box dme-modal-xl" role="dialog" @click.stop>
        <div class="dme-antec-modal-header">
          <h5 class="dme-antec-modal-title">
            <i class="mdi mdi-pill mr-2"></i>
            {{ editingPrescription ? 'Modifier' : 'Nouvelle' }} prescription médicamenteuse
          </h5>
          <button type="button" class="dme-antec-modal-close text-white" @click="closePrescriptionModal"
            :disabled="isSaving">&times;</button>
        </div>
        <div class="dme-antec-modal-body">
          <form @submit.prevent="savePrescription">
            <!-- Informations générales -->
            <fieldset class="form-group border px-3 py-3 mb-4 bg-light">
              <legend class="w-auto px-3">
                <b style="font-size: 12px; color: var(--clr-main);">
                  <i class="mdi mdi-information-outline mr-1"></i> INFORMATIONS GÉNÉRALES
                </b>
              </legend>
              <div class="row">
                <div class="col-md-4">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">Date de prescription <span
                        class="text-danger">*</span></label>
                    <input type="date" class="form-control form-control-sm" v-model="prescriptionForm.prescription_date"
                      required>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">Date de validité</label>
                    <input type="date" class="form-control form-control-sm" v-model="prescriptionForm.valid_until"
                      :min="validUntilMinDate">
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-group mb-2">
                    <label class="small font-weight-bold">Statut</label>
                    <select class="form-control form-control-sm" v-model="prescriptionForm.status">
                      <option value="active">Active</option>
                      <option value="completed">Terminée</option>
                      <option value="cancelled">Annulée</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="form-group mb-0">
                <label class="small font-weight-bold">Notes du prescripteur</label>
                <textarea class="form-control" rows="2" v-model="prescriptionForm.notes"
                  placeholder="Instructions générales, précautions particulières..."></textarea>
              </div>
            </fieldset>

            <!-- Médicaments -->
            <fieldset class="form-group border px-3 py-3 mb-4">
              <legend class="w-auto px-3">
                <b style="font-size: 12px; color: var(--clr-main);">
                  <i class="mdi mdi-pill mr-1"></i> MÉDICAMENTS PRESCRITS
                </b>
              </legend>

              <!-- Formulaire d'ajout de médicament -->
              <div class="card bg-light mb-3">
                <div class="card-body">
                  <h6 class="card-title small font-weight-bold mb-3">Ajouter un médicament</h6>
                  <div class="row">
                    <div class="col-md-4">
                      <div class="form-group mb-2">
                        <label class="small">Nom du médicament <span class="text-danger">*</span></label>
                        <input type="text" class="form-control form-control-sm"
                          v-model="prescriptionItemForm.medication_name" placeholder="ex: Paracétamol">
                      </div>
                    </div>
                    <div class="col-md-2">
                      <div class="form-group mb-2">
                        <label class="small">Dosage</label>
                        <input type="text" class="form-control form-control-sm" v-model="prescriptionItemForm.dosage"
                          placeholder="ex: 500mg">
                      </div>
                    </div>
                    <div class="col-md-2">
                      <div class="form-group mb-2">
                        <label class="small">Forme</label>
                        <input type="text" class="form-control form-control-sm" v-model="prescriptionItemForm.form"
                          placeholder="ex: Comprimé">
                      </div>
                    </div>
                    <div class="col-md-2">
                      <div class="form-group mb-2">
                        <label class="small">Quantité <span class="text-danger">*</span></label>
                        <input type="number" class="form-control form-control-sm"
                          v-model.number="prescriptionItemForm.quantity" min="1">
                      </div>
                    </div>
                    <div class="col-md-2">
                      <div class="form-group mb-2">
                        <label class="small">Voie</label>
                        <input type="text" class="form-control form-control-sm"
                          v-model="prescriptionItemForm.administration_route" placeholder="ex: Orale">
                      </div>
                    </div>
                  </div>
                  <div class="row">
                    <div class="col-md-3">
                      <div class="form-group mb-2">
                        <label class="small">Fréquence</label>
                        <input type="text" class="form-control form-control-sm" v-model="prescriptionItemForm.frequency"
                          placeholder="ex: 3x/jour">
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="form-group mb-2">
                        <label class="small">Durée (jours)</label>
                        <input type="number" class="form-control form-control-sm"
                          v-model.number="prescriptionItemForm.duration_days" min="1" placeholder="ex: 7">
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="form-group mb-2">
                        <label class="small">Instructions</label>
                        <input type="text" class="form-control form-control-sm"
                          v-model="prescriptionItemForm.instructions" placeholder="ex: Avant les repas">
                      </div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-sm text-white" @click="addPrescriptionItem"
                    style="background-color: var(--clr-main);">
                    <i class="mdi mdi-plus mr-1"></i> Ajouter le médicament
                  </button>
                </div>
              </div>

              <!-- Liste des médicaments ajoutés -->
              <div v-if="prescriptionForm.items.length > 0">
                <div class="table-responsive">
                  <table class="table table-sm table-bordered">
                    <thead class="thead-light">
                      <tr>
                        <th>Médicament</th>
                        <th>Dosage</th>
                        <th>Forme</th>
                        <th>Quantité</th>
                        <th>Voie</th>
                        <th>Fréquence</th>
                        <th>Durée</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(item, index) in prescriptionForm.items" :key="index">
                        <td>{{ item.medication_name }}</td>
                        <td>{{ item.dosage || 'N/A' }}</td>
                        <td>{{ item.form || 'N/A' }}</td>
                        <td>{{ item.quantity }}</td>
                        <td>{{ item.administration_route || 'N/A' }}</td>
                        <td>{{ item.frequency || 'N/A' }}</td>
                        <td>{{ item.duration_days ? item.duration_days + ' jours' : 'N/A' }}</td>
                        <td>
                          <button type="button" class="btn btn-sm btn-danger" @click="removePrescriptionItem(index)">
                            <i class="mdi mdi-delete"></i>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div v-else class="alert alert-warning mb-0">
                <i class="mdi mdi-information-outline mr-1"></i>
                Aucun médicament ajouté. Veuillez ajouter au moins un médicament.
              </div>
            </fieldset>

            <div class="dme-antec-modal-footer">
              <button type="button" class="btn btn-danger btn-sm" @click="closePrescriptionModal" :disabled="isSaving">
                <i class="mdi mdi-close mr-1"></i> Annuler
              </button>
              <button type="submit" class="btn btn-sm text-white"
                :disabled="isSaving || prescriptionForm.items.length === 0" style="background-color: var(--clr-main);">
                <span v-if="isSaving" class="spinner-border spinner-border-sm mr-1"></span>
                <i v-else class="mdi mdi-content-save mr-1"></i>
                {{ editingPrescription ? 'Modifier' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Document (Vue) -->
    <div v-show="showDocumentModal" class="dme-antec-modal-overlay" @click.self="closeDocumentModal">
      <div class="dme-antec-modal-box" role="dialog" @click.stop>
        <div class="dme-antec-modal-header">
          <h5 class="dme-antec-modal-title">{{ editingDocument ? 'Modifier' : 'Ajouter' }} un document</h5>
          <button type="button" class="dme-antec-modal-close text-white" @click="closeDocumentModal"
            :disabled="isSaving">&times;</button>
        </div>
        <div class="dme-antec-modal-body">
          <form @submit.prevent="saveDocument">
            <div class="form-group">
              <label>Titre <span class="text-danger">*</span></label>
              <input type="text" class="form-control" v-model="documentForm.title" required
                placeholder="ex: Radiographie thorax">
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="form-group">
                  <label>Type <span class="text-danger">*</span></label>
                  <select class="form-control" v-model="documentForm.type" required>
                    <option value="">Sélectionner</option>
                    <option value="certificat_medical">Certificat médical</option>
                    <option value="ordonnance">Ordonnance</option>
                    <option value="resultat_examen">Résultat d'examen</option>
                    <option value="compte_rendu">Compte-rendu</option>
                    <option value="imagerie">Imagerie</option>
                    <option value="laboratoire">Laboratoire</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>
              <div class="col-md-6">
                <div class="form-group">
                  <label>Date du document</label>
                  <input type="date" class="form-control" v-model="documentForm.document_date">
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" rows="3" v-model="documentForm.description"
                placeholder="Description du document..."></textarea>
            </div>
            <div class="form-group">
              <label>Fichier <span class="text-danger">*</span></label>
              <div class="custom-file">
                <input type="file" class="custom-file-input" id="documentFile" @change="handleFileSelect"
                  :required="!editingDocument">
                <label class="custom-file-label" for="documentFile">{{ documentForm.file ? documentForm.file.name :
                  'Choisir un fichier' }}</label>
              </div>
              <small class="form-text text-muted">Taille maximale : 10 MB</small>
            </div>
            <div class="dme-antec-modal-footer">
              <button type="button" class="btn btn-danger" @click="closeDocumentModal"
                :disabled="isSaving">Annuler</button>
              <button type="submit" class="btn btn-success" :disabled="isSaving">
                <span v-if="isSaving" class="spinner-border spinner-border-sm mr-1"></span>
                {{ editingDocument ? 'Modifier' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation (Vue) -->
    <div v-show="showConfirmDeleteModal" class="dme-antec-modal-overlay" @click.self="showConfirmDeleteModal = false">
      <div class="dme-antec-modal-box dme-modal-confirm" role="dialog" @click.stop>
        <div class="dme-antec-modal-header bg-danger">
          <h5 class="dme-antec-modal-title">Confirmation</h5>
          <button type="button" class="dme-antec-modal-close text-white"
            @click="showConfirmDeleteModal = false">&times;</button>
        </div>
        <div class="dme-antec-modal-body">
          <p class="mb-0">{{ confirmDeleteMessage }}</p>
        </div>
        <div class="dme-antec-modal-footer">
          <button type="button" class="btn btn-secondary" @click="showConfirmDeleteModal = false">Annuler</button>
          <button type="button" class="btn btn-danger" @click="confirmDeleteAction">Confirmer</button>
        </div>
      </div>
    </div>

  </section>
</template>

<script>
import { dmeService } from "@/_services";
import moment from "moment";
import $ from "jquery";
import "../../../../node_modules/bootstrap/dist/js/bootstrap.js";

export default {
  name: "Dme",
  props: ["uuid"],
  data() {
    return {
      isLoading: true,
      isAiLoading: false,
      isSaving: false,
      error: null,
      currentTab: 'identity',
      patient: {},
      observations: [],
      antecedents: [],
      // États de chargement pour les antécédents
      isSavingAntecedent: false,
      isDeletingAntecedent: false,
      editingAntecedentId: null,
      allergies: [],
      vaccinations: [],
      consultations: [],
      exams: [],
      measurements: [],
      labExams: [],
      imagingExams: [],
      prescriptions: [],
      documents: [],
      specialized_records: [],
      aiSummary: "Dossier prêt pour analyse.",
      aiRiskLevel: null,
      aiAlerts: [],
      aiStats: null,
      aiGeneratedAt: null,
      aiError: false,

      // Forms
      showAntecedentModal: false,
      editingAntecedent: null,
      antecedentForm: {
        type: '',
        name: '',
        cim10_code: '',
        description: '',
        start_date: '',
        end_date: '',
        is_cured: false
      },

      showAllergieModal: false,
      editingAllergie: null,
      allergieForm: {
        name: '',
        type: '',
        severity: '',
        discovery_date: '',
        reactions: '',
        description: ''
      },

      showObservationModal: false,
      editingObservation: null,
      observationForm: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
        blood_pressure: '',
        heart_rate: '',
        temperature: '',
        respiratory_rate: '',
        oxygen_saturation: '',
        weight: '',
        height: '',
        observation_date: ''
      },

      showVaccinationModal: false,
      editingVaccination: null,
      vaccinationForm: {
        vaccine_name: '',
        vaccine_code: '',
        vaccination_date: '',
        batch_number: '',
        administration_route: '',
        site: '',
        notes: '',
        next_dose_date: ''
      },

      // CIM-10 Search
      showCim10Search: false,
      cim10Results: [],
      searchCim10DebounceTimer: null,

      // Prescription Form
      showPrescriptionModal: false,
      editingPrescription: null,
      prescriptionForm: {
        prescription_date: '',
        notes: '',
        status: 'active',
        valid_until: '',
        items: []
      },
      prescriptionItemForm: {
        medication_name: '',
        dosage: '',
        form: '',
        administration_route: '',
        quantity: 1,
        frequency: '',
        instructions: '',
        duration_days: ''
      },

      // Document Form
      showDocumentModal: false,
      editingDocument: null,
      documentForm: {
        title: '',
        type: 'autre',
        description: '',
        document_date: '',
        file: null
      },

      // Confirmation modal (Vue)
      showConfirmDeleteModal: false,
      confirmDeleteMessage: '',
      confirmDeleteCallback: null
    };
  },
  computed: {
    unifiedTimeline() {
      const all = [];

      // Ajouter consultations (service_movments)
      if (Array.isArray(this.consultations)) {
        this.consultations.forEach(c => {
          all.push({ ...c, dme_type: 'consultation', date: c.created_at });
        });
      }

      // Ajouter observations SOAP
      if (Array.isArray(this.observations)) {
        this.observations.forEach(o => {
          all.push({ ...o, dme_type: 'observation', date: o.observation_date || o.created_at });
        });
      }

      // Ajouter specialized_records
      if (Array.isArray(this.specialized_records)) {
        this.specialized_records.forEach(s => {
          all.push({ ...s, dme_type: 'specialized', date: s.created_at });
        });
      }

      // Trier par date décroissante
      return all.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    labAndImagingRecords() {
      if (!Array.isArray(this.specialized_records)) return [];
      return this.specialized_records.filter(r =>
        r.record_type === 'Imagerie' || r.record_type === 'Laboratoire'
      );
    },

    // Pour le champ "Date de validité" : min = lendemain de la date de prescription (API exige valid_until > prescription_date)
    validUntilMinDate() {
      const d = this.prescriptionForm.prescription_date;
      if (!d) return '';
      const next = moment(d, 'YYYY-MM-DD').add(1, 'day');
      return next.format('YYYY-MM-DD');
    },
    uniqueMeasurementNames() {
      const names = new Set();
      if (Array.isArray(this.measurements)) {
        this.measurements.forEach(m => {
          if (m.name) names.add(m.name);
        });
      }
      return Array.from(names);
    },
    uniqueMeasurementDates() {
      const dates = new Set();
      if (Array.isArray(this.measurements)) {
        this.measurements.forEach(m => {
          dates.add(this.format_date(m.created_at));
        });
      }
      return Array.from(dates);
    }
  },

  mounted() {
    this.uuid = this.uuid || (this.$route && this.$route.params && this.$route.params.uuid);
    if (this.uuid) {
      this.fetchDme();
    } else {
      this.$toast.error("UUID du patient manquant");
      this.$router.push('/patients/list');
    }
  },

  methods: {
    getInitials() {
      if (this.patient.lastname && this.patient.firstname) {
        return (this.patient.lastname.charAt(0) + this.patient.firstname.charAt(0)).toUpperCase();
      }
      return '??';
    },

    async fetchDme(showLoading = true) {
      if (showLoading) {
        this.isLoading = true;
      }
      this.error = null;
      try {
        const res = await dmeService.getFullDme(this.uuid);

        // Gérer différentes structures de réponse
        let dmeData = null;
        if (res.data) {
          if (res.data.data) {
            dmeData = res.data.data;
          } else if (res.data.patient) {
            dmeData = res.data;
          }
        }

        if (dmeData) {
          this.patient = dmeData.patient || {};
          this.observations = dmeData.observations || [];

          // Forcer la mise à jour réactive de la liste des antécédents
          // Remplacer complètement le tableau pour forcer la réactivité Vue
          const newAntecedents = Array.isArray(dmeData.antecedents) ? dmeData.antecedents : [];

          // Utiliser Vue.set pour garantir la réactivité
          this.$set(this, 'antecedents', [...newAntecedents]);

          this.allergies = dmeData.allergies || [];
          this.vaccinations = dmeData.vaccinations || [];
          this.consultations = dmeData.consultations || [];
          this.labExams = dmeData.lab_exams || [];
          this.imagingExams = dmeData.imaging_exams || [];
          this.prescriptions = dmeData.prescriptions || [];
          this.documents = dmeData.documents || [];

          // Charger l'historique des consultations (service_movments)
          this.fetchHistory();

          // Vérifier que le patient existe
          if (!this.patient || !this.patient.uuid) {
            throw new Error('Données du patient incomplètes');
          }

          this.isLoading = false;
          if (showLoading) {
            this.fetchAiSummary();
          }
        } else {
          throw new Error('Structure de réponse invalide');
        }
      } catch (error) {
        console.error("Erreur DME:", error);

        // Déterminer le message d'erreur approprié
        let errorMessage = "Erreur de chargement du dossier médical.";

        if (error.response) {
          // Erreur HTTP (404, 500, etc.)
          if (error.response.status === 404) {
            errorMessage = "Patient non trouvé. Le dossier médical n'existe pas pour ce patient.";
          } else if (error.response.status === 403) {
            errorMessage = "Accès refusé. Vous n'avez pas les permissions nécessaires pour accéder à ce dossier.";
          } else if (error.response.status === 500) {
            errorMessage = "Erreur serveur. Veuillez réessayer plus tard ou contacter l'administrateur.";
          } else if (error.response.data && error.response.data.message) {
            errorMessage = error.response.data.message;
          } else if (error.response.data && error.response.data.error) {
            errorMessage = error.response.data.error;
          }
        } else if (error.message) {
          errorMessage = error.message;
        } else if (error.request) {
          errorMessage = "Impossible de contacter le serveur. Vérifiez votre connexion réseau.";
        }

        this.error = errorMessage;
        this.isLoading = false;
        if (showLoading) {
          this.$toast.error(errorMessage, {
            position: "top-right",
            timeout: 5000,
          });
        }
      }
    },

    getRecordIcon(type) {
      const icons = {
        'Imagerie': 'mdi-radiology-box',
        'Laboratoire': 'mdi-flask-outline',
        'Chirurgie': 'mdi-scalpel',
        'Infirmerie': 'mdi-nurse',
        'Maternité': 'mdi-baby-face-outline',
        'Pédiatrie': 'mdi-baby-carriage',
        'Urgences': 'mdi-ambulance',
        'Consultation Spécialisée': 'mdi-stethoscope'
      };
      return icons[type] || 'mdi-file-document-outline';
    },

    viewRecordImage(record) {
      if (!record.pictures) return;
      // Ouvrir l'image base64 dans un nouvel onglet ou modal
      const img = new Image();
      img.src = record.pictures.startsWith('data:') ? record.pictures : `data:image/jpeg;base64,${record.pictures}`;
      const w = window.open("");
      w.document.write(img.outerHTML);
    },

    async fetchHistory() {
      try {
        const res = await dmeService.getHistory(this.uuid);
        if (res && res.data && res.data.data) {
          const d = res.data.data;
          this.consultations = d.consultations || [];
          this.measurements = d.measurements || [];
          this.prescriptions = d.prescriptions || [];
          this.exams = d.exams || [];
          this.allergies = d.allergies || [];
          this.antecedents = d.antecedents || [];
          this.vaccinations = d.vaccinations || [];
          this.documents = d.documents || [];
          this.specialized_records = d.specialized_records || [];
        }
      } catch (error) {
        console.error("Erreur lors du chargement de l'historique:", error);
      }
    },

    async fetchAiSummary() {
      this.isAiLoading = true;
      this.aiError = false;
      try {
        const res = await dmeService.getAiSummary(this.uuid);
        const data = res.data && res.data.data ? res.data.data : null;
        if (data) {
          this.aiSummary = data.summary || 'Analyse indisponible.';
          this.aiRiskLevel = data.risk_level || 'unknown';
          this.aiAlerts = data.alerts || [];
          this.aiStats = data.stats || null;
          if (data.generated_at) {
            // Formater la date de génération de façon lisible
            const d = new Date(data.generated_at);
            this.aiGeneratedAt = 'Générée le ' + d.toLocaleDateString('fr-FR') +
              ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
          }
        } else {
          this.aiSummary = 'Analyse indisponible.';
          this.aiError = true;
        }
      } catch (error) {
        this.aiSummary = 'Analyse indisponible.';
        this.aiError = true;
      } finally {
        this.isAiLoading = false;
      }
    },

    format_date(value) {
      if (!value) return 'N/A';
      return moment(String(value)).format('DD/MM/YYYY');
    },

    getMeasurementValue(date, name) {
      const m = this.measurements.find(item =>
        this.format_date(item.created_at) === date && item.name === name
      );
      return m ? m.value : '-';
    },

    // Antécédents
    openAntecedentModal() {
      this.editingAntecedent = null;
      this.editingAntecedentId = null;
      this.antecedentForm = {
        type: '',
        name: '',
        cim10_code: '',
        description: '',
        start_date: '',
        end_date: '',
        is_cured: false
      };
      this.showAntecedentModal = true;
    },

    closeAntecedentModal() {
      if (this.isSavingAntecedent) return;
      this.showAntecedentModal = false;
      this.editingAntecedent = null;
      this.editingAntecedentId = null;
    },

    editAntecedent(atcd) {
      if (this.isSavingAntecedent || this.isDeletingAntecedent) return;
      this.editingAntecedent = atcd;
      this.editingAntecedentId = atcd.id;
      this.antecedentForm = {
        type: atcd.type || '',
        name: atcd.name || '',
        cim10_code: atcd.cim10_code || '',
        description: atcd.description || '',
        start_date: atcd.start_date ? moment(atcd.start_date).format('YYYY-MM-DD') : '',
        end_date: atcd.end_date ? moment(atcd.end_date).format('YYYY-MM-DD') : '',
        is_cured: atcd.is_cured || false
      };
      if (this.antecedentForm.end_date) {
        this.antecedentForm.is_cured = true;
      }
      this.showAntecedentModal = true;
    },

    handleEndDateChange() {
      // Si une date de fin est renseignée, passer automatiquement is_cured à true
      if (this.antecedentForm.end_date) {
        this.antecedentForm.is_cured = true;
      } else {
        // Si la date de fin est supprimée, permettre la modification manuelle
        // On ne force pas à false car l'utilisateur peut vouloir garder "Guéri" même sans date de fin
      }
    },

    async saveAntecedent() {
      if (this.isSavingAntecedent) return;

      this.isSavingAntecedent = true;
      try {
        // Validation des champs requis
        if (!this.antecedentForm.name || !this.antecedentForm.name.trim()) {
          this.$toast.error('Le nom de l\'antécédent est requis');
          this.isSavingAntecedent = false;
          return;
        }
        if (!this.antecedentForm.type || !this.antecedentForm.type.trim()) {
          this.$toast.error('Le type d\'antécédent est requis');
          this.isSavingAntecedent = false;
          return;
        }

        // Si une date de fin est renseignée, forcer is_cured à true
        if (this.antecedentForm.end_date && this.antecedentForm.end_date.trim()) {
          this.antecedentForm.is_cured = true;
        }

        // Garde-fou : patient.id requis pour la création
        if (!this.editingAntecedent && (!this.patient || this.patient.id == null)) {
          this.$toast.error('Données du patient incomplètes. Impossible d\'ajouter un antécédent.');
          this.isSavingAntecedent = false;
          return;
        }

        // Normaliser is_cured en booléen (éviter chaîne "true"/"false" depuis le select)
        const isCured = this.antecedentForm.is_cured === true || this.antecedentForm.is_cured === 'true';

        // Préparer les données en nettoyant les valeurs vides et en convertissant les types
        const data = {
          name: this.antecedentForm.name.trim(),
          type: this.antecedentForm.type.trim(),
          cim10_code: (this.antecedentForm.cim10_code && this.antecedentForm.cim10_code.trim()) || null,
          description: (this.antecedentForm.description && this.antecedentForm.description.trim()) || null,
          start_date: (this.antecedentForm.start_date && this.antecedentForm.start_date.trim()) || null,
          end_date: (this.antecedentForm.end_date && this.antecedentForm.end_date.trim()) || null,
          is_cured: isCured
        };

        // Ajouter patients_id seulement pour la création (pas pour la mise à jour)
        if (!this.editingAntecedent) {
          data.patients_id = this.patient.id;
        }

        let res;
        if (this.editingAntecedent) {
          res = await dmeService.updateAntecedent(this.editingAntecedent.id, data);

          // Extraire l’antécédent mis à jour (même logique que pour create)
          const inner = res.data && res.data.data;
          let updatedAtcd = (inner && inner.data && typeof inner.data === 'object' && inner.data.id != null)
            ? inner.data
            : (inner && typeof inner === 'object' && inner.id != null)
              ? inner
              : { ...this.editingAntecedent, ...data };
          const index = this.antecedents.findIndex(a => a.id === this.editingAntecedent.id);
          if (index !== -1) {
            this.antecedents.splice(index, 1, updatedAtcd);
          }
        } else {
          res = await dmeService.createAntecedent(data);

          // Extraire l’antécédent créé (réponse possible : res.data.data.data ou res.data.data = { data, message })
          const inner = res.data && res.data.data;
          let newAtcd = (inner && inner.data && typeof inner.data === 'object' && inner.data.id != null)
            ? inner.data
            : (inner && typeof inner === 'object' && inner.id != null)
              ? inner
              : null;
          if (!newAtcd) {
            newAtcd = { ...data, id: (inner && inner.id) || (inner && inner.data && inner.data.id) || Date.now() };
          }
          // Mise à jour réactive de la liste (Vue 2)
          this.antecedents.splice(0, 0, newAtcd);
        }

        const successMessage = (res.data && res.data.data && res.data.data.message) ? res.data.data.message
          : (res.data && res.data.message) ? res.data.message
            : 'Antécédent enregistré avec succès';
        this.$toast.success(successMessage);
        this.showAntecedentModal = false;

        // Réinitialiser le formulaire et l'état d'édition
        this.editingAntecedent = null;
        this.editingAntecedentId = null;
        this.antecedentForm = {
          type: '',
          name: '',
          cim10_code: '',
          description: '',
          start_date: '',
          end_date: '',
          is_cured: false
        };

        // Ne pas appeler fetchDme ici pour éviter d’écraser la liste avec des données pas encore à jour
      } catch (error) {
        console.error('Erreur sauvegarde antécédent:', error);
        console.error('Détails de l\'erreur:', error.response);

        // Afficher un message d'erreur détaillé
        let errorMessage = 'Erreur lors de l\'enregistrement';
        if (error.response && error.response.data) {
          if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else if (error.response.data.errors) {
            // Afficher les erreurs de validation
            const errors = error.response.data.errors;
            const errorList = Object.keys(errors).map(key => {
              const messages = Array.isArray(errors[key]) ? errors[key] : [errors[key]];
              return `${key}: ${messages.join(', ')}`;
            }).join('\n');
            errorMessage = `Erreurs de validation:\n${errorList}`;
          }
        }

        this.$toast.error(errorMessage);
        // En cas d'erreur, rafraîchir pour récupérer l'état correct
        await this.fetchDme(false);
      } finally {
        this.isSavingAntecedent = false;
      }
    },

    async deleteAntecedent(id) {
      if (this.isDeletingAntecedent || this.isSavingAntecedent) return;

      this.showConfirmDelete('Êtes-vous sûr de vouloir supprimer cet antécédent ?', async () => {
        this.isDeletingAntecedent = true;
        this.editingAntecedentId = id;

        // Sauvegarder l'index pour pouvoir restaurer en cas d'erreur
        const index = this.antecedents.findIndex(a => a.id === id);
        const deletedItem = index !== -1 ? this.antecedents[index] : null;

        try {
          const res = await dmeService.deleteAntecedent(id);
          const successMessage = (res.data && res.data.message) || (res.data && res.data.data && res.data.data.message) || 'Antécédent supprimé avec succès';
          this.$toast.success(successMessage);

          // Suppression locale (Optimistic UI update)
          const index = this.antecedents.findIndex(a => a.id === id);
          if (index !== -1) {
            this.antecedents.splice(index, 1);
          }

          // Rafraîchir en arrière-plan pour synchroniser
          this.fetchDme(false);
        } catch (error) {
          console.error('Erreur suppression antécédent:', error);
          const errorMessage = (error.response && error.response.data && error.response.data.message) || 'Erreur lors de la suppression de l\'antécédent';
          this.$toast.error(errorMessage);

          // Rafraîchir pour récupérer l'état correct du serveur
          await this.fetchDme(false);
        } finally {
          this.isDeletingAntecedent = false;
          this.editingAntecedentId = null;
        }
      });
    },

    // Allergies
    openAllergieModal() {
      this.editingAllergie = null;
      this.allergieForm = {
        name: '',
        type: '',
        severity: '',
        discovery_date: moment().format('YYYY-MM-DD'),
        reactions: '',
        description: ''
      };
      this.showAllergieModal = true;
    },

    closeAllergieModal() {
      if (this.isSaving) return;
      this.showAllergieModal = false;
      this.editingAllergie = null;
    },

    editAllergie(all) {
      this.editingAllergie = all;
      this.allergieForm = {
        name: all.name || '',
        type: all.type || '',
        severity: all.severity || '',
        discovery_date: all.discovery_date ? moment(all.discovery_date).format('YYYY-MM-DD') : '',
        reactions: all.reactions || '',
        description: all.description || ''
      };
      this.showAllergieModal = true;
    },

    async saveAllergie() {
      if (!this.patient || this.patient.id == null) {
        this.$toast.error('Données du patient incomplètes.');
        return;
      }
      this.isSaving = true;
      try {
        const data = {
          ...this.allergieForm,
          patients_id: this.patient.id
        };
        let res;
        if (this.editingAllergie) {
          res = await dmeService.updateAllergie(this.editingAllergie.id, data);
          const inner = res.data && res.data.data;
          const updated = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : { ...this.editingAllergie, ...data };
          const idx = this.allergies.findIndex(a => a.id === this.editingAllergie.id);
          if (idx !== -1) this.allergies.splice(idx, 1, updated);
        } else {
          res = await dmeService.createAllergie(data);
          const inner = res.data && res.data.data;
          let created = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : null;
          if (!created) created = { ...data, id: (inner && inner.id) || (inner && inner.data && inner.data.id) || Date.now() };
          this.allergies.splice(0, 0, created);
        }
        this.$toast.success((res.data && res.data.data && res.data.data.message) || res.data.message || 'Allergie enregistrée avec succès');
        this.showAllergieModal = false;
        this.editingAllergie = null;
      } catch (error) {
        console.error('Erreur sauvegarde allergie:', error);
        this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de l\'enregistrement');
      } finally {
        this.isSaving = false;
      }
    },

    async deleteAllergie(id) {
      this.showConfirmDelete('Êtes-vous sûr de vouloir supprimer cette allergie ?', async () => {
        try {
          await dmeService.deleteAllergie(id);
          this.$toast.success('Allergie supprimée avec succès');
          const idx = this.allergies.findIndex(a => a.id === id);
          if (idx !== -1) this.allergies.splice(idx, 1);
        } catch (error) {
          console.error('Erreur suppression allergie:', error);
          this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de la suppression');
        }
      });
    },

    getSeverityStyle(severity) {
      const styles = {
        'léger': 'border-left: 4px solid #28a745 !important;',
        'modéré': 'border-left: 4px solid #ffc107 !important;',
        'sévère': 'border-left: 4px solid #ff9800 !important;',
        'anaphylaxie': 'border-left: 4px solid #dc3545 !important;'
      };
      return styles[severity] || '';
    },

    getSeverityBadgeClass(severity) {
      const classes = {
        'léger': 'badge-success',
        'modéré': 'badge-warning',
        'sévère': 'badge-danger',
        'anaphylaxie': 'badge-danger'
      };
      return classes[severity] || 'badge-secondary';
    },

    // Observations
    openObservationModal() {
      this.editingObservation = null;
      this.observationForm = {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
        blood_pressure: '',
        heart_rate: '',
        temperature: '',
        respiratory_rate: '',
        oxygen_saturation: '',
        weight: '',
        height: '',
        observation_date: moment().format('YYYY-MM-DDTHH:mm')
      };
      this.showObservationModal = true;
    },

    closeObservationModal() {
      if (this.isSaving) return;
      this.showObservationModal = false;
      this.editingObservation = null;
    },

    editObservation(obs) {
      this.editingObservation = obs;
      this.observationForm = {
        subjective: obs.subjective || '',
        objective: obs.objective || '',
        assessment: obs.assessment || '',
        plan: obs.plan || '',
        blood_pressure: obs.blood_pressure || '',
        heart_rate: obs.heart_rate || '',
        temperature: obs.temperature || '',
        respiratory_rate: obs.respiratory_rate || '',
        oxygen_saturation: obs.oxygen_saturation || '',
        weight: obs.weight || '',
        height: obs.height || '',
        observation_date: obs.observation_date
          ? moment(obs.observation_date).format('YYYY-MM-DDTHH:mm')
          : moment().format('YYYY-MM-DDTHH:mm')
      };
      this.showObservationModal = true;
    },

    async saveObservation() {
      if (!this.patient || this.patient.id == null) {
        this.$toast.error('Données du patient incomplètes.');
        return;
      }
      this.isSaving = true;
      try {
        const data = { ...this.observationForm, patients_id: this.patient.id };
        let res;
        if (this.editingObservation) {
          res = await dmeService.updateObservation(this.editingObservation.id, data);
          const inner = res.data && res.data.data;
          const updated = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : { ...this.editingObservation, ...data };
          const idx = this.observations.findIndex(o => o.id === this.editingObservation.id);
          if (idx !== -1) this.observations.splice(idx, 1, updated);
        } else {
          res = await dmeService.createObservation(data);
          const inner = res.data && res.data.data;
          let created = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : null;
          if (!created) created = { ...data, id: (inner && inner.id) || (inner && inner.data && inner.data.id) || Date.now() };
          this.observations.splice(0, 0, created);
        }
        this.$toast.success((res.data && res.data.data && res.data.data.message) || res.data.message || 'Observation enregistrée avec succès');
        this.showObservationModal = false;
        this.editingObservation = null;
      } catch (error) {
        console.error('Erreur sauvegarde observation:', error);
        this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de l\'enregistrement');
      } finally {
        this.isSaving = false;
      }
    },

    async deleteObservation(id) {
      this.showConfirmDelete('Êtes-vous sûr de vouloir supprimer cette observation ?', async () => {
        try {
          await dmeService.deleteObservation(id);
          this.$toast.success('Observation supprimée avec succès');
          const idx = this.observations.findIndex(o => o.id === id);
          if (idx !== -1) this.observations.splice(idx, 1);
        } catch (error) {
          console.error('Erreur suppression observation:', error);
          this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de la suppression');
        }
      });
    },

    // Vaccinations
    openVaccinationModal() {
      this.editingVaccination = null;
      this.vaccinationForm = {
        vaccine_name: '',
        vaccine_code: '',
        vaccination_date: moment().format('YYYY-MM-DD'),
        batch_number: '',
        administration_route: '',
        site: '',
        notes: '',
        next_dose_date: ''
      };
      this.showVaccinationModal = true;
    },

    closeVaccinationModal() {
      if (this.isSaving) return;
      this.showVaccinationModal = false;
      this.editingVaccination = null;
    },

    editVaccination(vacc) {
      this.editingVaccination = vacc;
      this.vaccinationForm = {
        vaccine_name: vacc.vaccine_name || '',
        vaccine_code: vacc.vaccine_code || '',
        vaccination_date: vacc.vaccination_date ? moment(vacc.vaccination_date).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'),
        batch_number: vacc.batch_number || '',
        administration_route: vacc.administration_route || '',
        site: vacc.site || '',
        notes: vacc.notes || '',
        next_dose_date: vacc.next_dose_date ? moment(vacc.next_dose_date).format('YYYY-MM-DD') : ''
      };
      this.showVaccinationModal = true;
    },

    async saveVaccination() {
      if (!this.patient || this.patient.id == null) {
        this.$toast.error('Données du patient incomplètes.');
        return;
      }
      this.isSaving = true;
      try {
        const data = { ...this.vaccinationForm, patients_id: this.patient.id };
        let res;
        if (this.editingVaccination) {
          res = await dmeService.updateVaccination(this.editingVaccination.id, data);
          const inner = res.data && res.data.data;
          const updated = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : { ...this.editingVaccination, ...data };
          const idx = this.vaccinations.findIndex(v => v.id === this.editingVaccination.id);
          if (idx !== -1) this.vaccinations.splice(idx, 1, updated);
        } else {
          res = await dmeService.createVaccination(data);
          const inner = res.data && res.data.data;
          let created = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : null;
          if (!created) created = { ...data, id: (inner && inner.id) || (inner && inner.data && inner.data.id) || Date.now() };
          this.vaccinations.splice(0, 0, created);
        }
        this.$toast.success((res.data && res.data.data && res.data.data.message) || res.data.message || 'Vaccination enregistrée avec succès');
        this.showVaccinationModal = false;
        this.editingVaccination = null;
      } catch (error) {
        console.error('Erreur sauvegarde vaccination:', error);
        this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de l\'enregistrement');
      } finally {
        this.isSaving = false;
      }
    },

    async deleteVaccination(id) {
      this.showConfirmDelete('Êtes-vous sûr de vouloir supprimer cette vaccination ?', async () => {
        try {
          await dmeService.deleteVaccination(id);
          this.$toast.success('Vaccination supprimée avec succès');
          const idx = this.vaccinations.findIndex(v => v.id === id);
          if (idx !== -1) this.vaccinations.splice(idx, 1);
        } catch (error) {
          console.error('Erreur suppression vaccination:', error);
          this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de la suppression');
        }
      });
    },

    // CIM-10 Search (debounce 300 ms pour limiter les appels API)
    searchCim10() {
      const query = (this.antecedentForm.cim10_code || '').trim();
      if (this.searchCim10DebounceTimer) {
        clearTimeout(this.searchCim10DebounceTimer);
        this.searchCim10DebounceTimer = null;
      }
      if (!query || query.length < 2) {
        this.cim10Results = [];
        return;
      }
      this.searchCim10DebounceTimer = setTimeout(async () => {
        this.searchCim10DebounceTimer = null;
        try {
          const res = await dmeService.searchCim10(query);
          this.cim10Results = res.data || [];
          this.showCim10Search = true;
        } catch (error) {
          console.error('Erreur recherche CIM-10:', error);
        }
      }, 300);
    },

    selectCim10(item) {
      this.antecedentForm.cim10_code = item.code;
      this.showCim10Search = false;
      this.cim10Results = [];
    },

    // Prescriptions
    openPrescriptionModal() {
      this.editingPrescription = null;
      this.prescriptionForm = {
        prescription_date: moment().format('YYYY-MM-DD'),
        notes: '',
        status: 'active',
        valid_until: '',
        items: []
      };
      this.prescriptionItemForm = {
        medication_name: '',
        dosage: '',
        form: '',
        administration_route: '',
        quantity: 1,
        frequency: '',
        instructions: '',
        duration_days: ''
      };
      this.showPrescriptionModal = true;
    },

    closePrescriptionModal() {
      if (this.isSaving) return;
      this.showPrescriptionModal = false;
      this.editingPrescription = null;
    },

    addPrescriptionItem() {
      if (!this.prescriptionItemForm.medication_name || !this.prescriptionItemForm.medication_name.trim()) {
        this.$toast.warning('Veuillez saisir le nom du médicament');
        return;
      }
      if (!this.prescriptionItemForm.quantity || this.prescriptionItemForm.quantity < 1) {
        this.$toast.warning('La quantité doit être au moins égale à 1');
        return;
      }

      // Ajouter l'item avec les valeurs formatées
      this.prescriptionForm.items.push({
        medication_name: this.prescriptionItemForm.medication_name.trim(),
        dosage: this.prescriptionItemForm.dosage ? this.prescriptionItemForm.dosage.trim() : null,
        form: this.prescriptionItemForm.form ? this.prescriptionItemForm.form.trim() : null,
        administration_route: this.prescriptionItemForm.administration_route ? this.prescriptionItemForm.administration_route.trim() : null,
        quantity: parseInt(this.prescriptionItemForm.quantity) || 1,
        frequency: this.prescriptionItemForm.frequency ? this.prescriptionItemForm.frequency.trim() : null,
        instructions: this.prescriptionItemForm.instructions ? this.prescriptionItemForm.instructions.trim() : null,
        duration_days: this.prescriptionItemForm.duration_days ? parseInt(this.prescriptionItemForm.duration_days) : null
      });

      // Réinitialiser le formulaire
      this.prescriptionItemForm = {
        medication_name: '',
        dosage: '',
        form: '',
        administration_route: '',
        quantity: 1,
        frequency: '',
        instructions: '',
        duration_days: ''
      };

      this.$toast.success('Médicament ajouté à la prescription');
    },

    removePrescriptionItem(index) {
      this.prescriptionForm.items.splice(index, 1);
    },

    async savePrescription() {
      if (this.prescriptionForm.items.length === 0) {
        this.$toast.warning('Veuillez ajouter au moins un médicament');
        return;
      }

      // Validation des champs requis
      if (!this.prescriptionForm.prescription_date) {
        this.$toast.warning('Veuillez saisir la date de prescription');
        return;
      }

      // valid_until doit être strictement postérieure à prescription_date (règle API)
      if (this.prescriptionForm.valid_until && this.prescriptionForm.prescription_date) {
        if (this.prescriptionForm.valid_until <= this.prescriptionForm.prescription_date) {
          this.$toast.warning('La date de validité doit être postérieure à la date de prescription.');
          return;
        }
      }

      this.isSaving = true;
      try {
        // Préparer les données avec formatage correct
        const data = {
          patients_id: this.patient.id,
          prescription_date: this.prescriptionForm.prescription_date,
          notes: this.prescriptionForm.notes || null,
          status: this.prescriptionForm.status || 'active',
          valid_until: this.prescriptionForm.valid_until || null,
          items: this.prescriptionForm.items.map(item => ({
            medication_name: item.medication_name,
            dosage: item.dosage || null,
            form: item.form || null,
            administration_route: item.administration_route || null,
            quantity: parseInt(item.quantity) || 1,
            frequency: item.frequency || null,
            instructions: item.instructions || null,
            duration_days: item.duration_days ? parseInt(item.duration_days) : null
          }))
        };

        let res;
        if (this.editingPrescription) {
          res = await dmeService.updatePrescription(this.editingPrescription.id, data);
        } else {
          res = await dmeService.createPrescription(data);
        }

        const inner = res.data && res.data.data;
        const createdOrUpdated = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : null;
        if (this.editingPrescription && createdOrUpdated) {
          const idx = this.prescriptions.findIndex(p => p.id === this.editingPrescription.id);
          if (idx !== -1) this.prescriptions.splice(idx, 1, createdOrUpdated);
        } else if (!this.editingPrescription && createdOrUpdated) {
          this.prescriptions.splice(0, 0, createdOrUpdated);
        }
        this.$toast.success((res.data && res.data.data && res.data.data.message) || res.data.message || 'Prescription enregistrée avec succès');
        this.showPrescriptionModal = false;
        this.editingPrescription = null;
      } catch (error) {
        console.error('Erreur sauvegarde prescription:', error);
        let errorMessage = 'Erreur lors de l\'enregistrement';
        if (error.response && error.response.data) {
          if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else if (error.response.data.errors) {
            // Afficher les erreurs de validation
            const errors = error.response.data.errors;
            const firstError = Object.values(errors)[0];
            errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
          }
        }
        this.$toast.error(errorMessage);
      } finally {
        this.isSaving = false;
      }
    },

    viewPrescription(presc) {
      this.editingPrescription = presc;
      this.prescriptionForm = {
        prescription_date: presc.prescription_date ? moment(presc.prescription_date).format('YYYY-MM-DD') : '',
        notes: presc.notes || '',
        status: presc.status || 'active',
        valid_until: presc.valid_until ? moment(presc.valid_until).format('YYYY-MM-DD') : '',
        items: presc.items || []
      };
      this.showPrescriptionModal = true;
    },

    async deletePrescription(id) {
      this.showConfirmDelete('Êtes-vous sûr de vouloir supprimer cette prescription ?', async () => {
        try {
          await dmeService.deletePrescription(id);
          this.$toast.success('Prescription supprimée avec succès');
          const idx = this.prescriptions.findIndex(p => p.id === id);
          if (idx !== -1) this.prescriptions.splice(idx, 1);
        } catch (error) {
          console.error('Erreur suppression prescription:', error);
          this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de la suppression');
        }
      });
    },

    getPrescriptionStatusBadge(status) {
      const badges = {
        'active': 'badge-success',
        'completed': 'badge-info',
        'cancelled': 'badge-danger'
      };
      return badges[status] || 'badge-secondary';
    },

    getPrescriptionStatusLabel(status) {
      const labels = {
        'active': 'Active',
        'completed': 'Terminée',
        'cancelled': 'Annulée'
      };
      return labels[status] || status;
    },

    // Documents
    openDocumentModal() {
      this.editingDocument = null;
      this.documentForm = {
        title: '',
        type: 'autre',
        description: '',
        document_date: moment().format('YYYY-MM-DD'),
        file: null
      };
      this.showDocumentModal = true;
    },

    closeDocumentModal() {
      if (this.isSaving) return;
      this.showDocumentModal = false;
      this.editingDocument = null;
    },

    handleFileSelect(event) {
      this.documentForm.file = event.target.files[0];
      // Mettre à jour le label du fichier
      const label = document.querySelector('label[for="documentFile"]');
      if (label && this.documentForm.file) {
        label.textContent = this.documentForm.file.name;
      }
    },

    async saveDocument() {
      if (!this.documentForm.file) {
        this.$toast.warning('Veuillez sélectionner un fichier');
        return;
      }

      this.isSaving = true;
      try {
        const formData = new FormData();
        formData.append('patients_id', this.patient.id);
        formData.append('title', this.documentForm.title);
        formData.append('type', this.documentForm.type);
        formData.append('description', this.documentForm.description || '');
        formData.append('document_date', this.documentForm.document_date);
        formData.append('file', this.documentForm.file);

        let res;
        if (this.editingDocument) {
          res = await dmeService.updateDocument(this.editingDocument.id, formData);
        } else {
          res = await dmeService.createDocument(formData);
        }

        const inner = res.data && res.data.data;
        const createdOrUpdated = (inner && inner.data && inner.data.id != null) ? inner.data : (inner && inner.id != null) ? inner : null;
        if (this.editingDocument && createdOrUpdated) {
          const idx = this.documents.findIndex(d => d.id === this.editingDocument.id);
          if (idx !== -1) this.documents.splice(idx, 1, createdOrUpdated);
        } else if (!this.editingDocument && createdOrUpdated) {
          this.documents.splice(0, 0, createdOrUpdated);
        }
        this.$toast.success((res.data && res.data.data && res.data.data.message) || res.data.message || 'Document enregistré avec succès');
        this.showDocumentModal = false;
        this.editingDocument = null;
      } catch (error) {
        console.error('Erreur sauvegarde document:', error);
        this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de l\'enregistrement');
      } finally {
        this.isSaving = false;
      }
    },

    async downloadDocument(id) {
      try {
        const res = await dmeService.downloadDocument(id);

        // Vérifier si la réponse est un blob
        if (res.data instanceof Blob) {
          const blob = res.data;
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          const docItem = this.documents.find(d => d.id === id);
          link.download = docItem ? docItem.file_name : 'document';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          this.$toast.success('Téléchargement démarré');
        } else {
          // Si ce n'est pas un blob, c'est probablement une erreur JSON
          const errorMessage = res.data?.message || res.data?.data?.message || 'Erreur lors du téléchargement';
          this.$toast.error(errorMessage);
        }
      } catch (error) {
        console.error('Erreur téléchargement:', error);
        let errorMessage = 'Erreur lors du téléchargement du document';

        if (error.response) {
          const status = error.response.status;

          if (error.response.data) {
            // Si c'est un blob d'erreur, essayer de le lire
            if (error.response.data instanceof Blob) {
              try {
                const text = await error.response.data.text();
                try {
                  const json = JSON.parse(text);
                  errorMessage = json.message || json.data?.message || errorMessage;
                } catch (e) {
                  // Ce n'est pas du JSON, utiliser le message par défaut
                }
              } catch (e) {
                console.error('Erreur lecture blob:', e);
              }
            } else if (error.response.data.message) {
              errorMessage = error.response.data.message;
            } else if (error.response.data.data && error.response.data.data.message) {
              errorMessage = error.response.data.data.message;
            }
          }

          if (status === 404) {
            errorMessage = errorMessage || 'Document non trouvé. Le fichier peut avoir été supprimé.';
          } else if (status === 500) {
            errorMessage = errorMessage || 'Erreur serveur lors du téléchargement';
          }
        } else if (error.request) {
          errorMessage = 'Impossible de contacter le serveur';
        }

        this.$toast.error(errorMessage);
      }
    },

    async deleteDocument(id) {
      this.showConfirmDelete('Êtes-vous sûr de vouloir supprimer ce document ?', async () => {
        try {
          await dmeService.deleteDocument(id);
          this.$toast.success('Document supprimé avec succès');
          const idx = this.documents.findIndex(d => d.id === id);
          if (idx !== -1) this.documents.splice(idx, 1);
        } catch (error) {
          console.error('Erreur suppression document:', error);
          this.$toast.error((error.response && error.response.data && error.response.data.message) || 'Erreur lors de la suppression');
        }
      });
    },

    // Méthodes pour le modal de confirmation (Vue)
    showConfirmDelete(message, callback) {
      this.confirmDeleteMessage = message;
      this.confirmDeleteCallback = callback;
      this.showConfirmDeleteModal = true;
    },

    async confirmDeleteAction() {
      if (this.confirmDeleteCallback) {
        try {
          await this.confirmDeleteCallback();
        } catch (error) {
          console.error('Erreur lors de la suppression:', error);
        }
      }
      this.showConfirmDeleteModal = false;
      this.confirmDeleteCallback = null;
    },

    getDocumentIcon(type) {
      const icons = {
        'certificat_medical': 'mdi-certificate',
        'ordonnance': 'mdi-pill',
        'resultat_examen': 'mdi-file-document-outline',
        'compte_rendu': 'mdi-file-document',
        'imagerie': 'mdi-x-ray',
        'laboratoire': 'mdi-test-tube',
        'autre': 'mdi-file'
      };
      return icons[type] || 'mdi-file';
    },

    getDocumentTypeLabel(type) {
      const labels = {
        'certificat_medical': 'Certificat médical',
        'ordonnance': 'Ordonnance',
        'resultat_examen': 'Résultat examen',
        'compte_rendu': 'Compte-rendu',
        'imagerie': 'Imagerie',
        'laboratoire': 'Laboratoire',
        'autre': 'Autre'
      };
      return labels[type] || type;
    },

    formatFileSize(bytes) {
      if (!bytes) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    },

    getDoctorName(doctor) {
      if (!doctor) {
        return 'Consultant';
      }

      const lastname = doctor.lastname || '';
      const firstname = doctor.firstname || '';

      if (!lastname && !firstname) {
        return 'Consultant';
      }

      return (lastname + ' ' + firstname).trim() || 'Consultant';
    }
  }
};
</script>

<style scoped>
.dme-page {
  background-color: #f5f7fb;
}

/* Modals DME : au-dessus du layout et du footer (overlay en position fixe sur toute la viewport) */
.dme-antec-modal-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
  z-index: 99999 !important;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 4rem;
  padding-bottom: 2rem;
  overflow-y: auto;
  background-color: rgba(15, 23, 42, 0.4);
}

.dme-antec-modal-box {
  background: #fff;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.32);
  width: 100%;
  max-width: 800px;
  margin-bottom: 2rem;
  flex-shrink: 0;
}

.dme-antec-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  background: linear-gradient(120deg, var(--clr-main), #0b4ea2);
  border-top-left-radius: 14px;
  border-top-right-radius: 14px;
  color: #fff;
}

.dme-antec-modal-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.dme-antec-modal-close {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  padding: 0 0.25rem;
  opacity: 0.9;
}

.dme-antec-modal-close:hover {
  opacity: 1;
}

.dme-antec-modal-body {
  padding: 1.25rem;
  background: #fff;
}

.dme-antec-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
  background: #f9fafb;
  border-top: 1px solid rgba(226, 232, 240, 0.9);
  border-bottom-left-radius: 14px;
  border-bottom-right-radius: 14px;
}

.dme-modal-xl {
  max-width: 1140px;
}

.dme-modal-allergie .dme-antec-modal-header {
  background: linear-gradient(120deg, #dc3545, #c82333) !important;
}

.dme-modal-confirm .dme-antec-modal-header {
  background: linear-gradient(120deg, #dc3545, #c82333) !important;
}

.dme-modal-info .dme-antec-modal-header {
  background: linear-gradient(120deg, #17a2b8, #138496) !important;
}

.dme-shell {
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
}

.dme-header {
  padding-bottom: 0.25rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.35);
}

.dme-header-icon {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(17, 94, 234, 0.06);
  color: var(--clr-main);
  font-size: 1.3rem;
}

.dme-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
}

.dme-subtitle {
  font-size: 0.8rem;
}

.dme-back-btn {
  border-radius: 999px;
  padding: 0.35rem 0.9rem;
  font-size: 0.8rem;
}

.dme-layout {
  row-gap: 1.5rem;
}

.dme-sidebar {
  display: flex;
  flex-direction: column;
}

.dme-main {
  display: flex;
  flex-direction: column;
}

.dme-patient-card {
  border: none;
  background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);
}

.dme-patient-label {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  font-weight: 600;
  color: rgba(15, 23, 42, 0.6);
  text-transform: uppercase;
  margin-bottom: 0.35rem;
}

.dme-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  box-shadow: 0 10px 25px rgba(22, 163, 74, 0.35);
}

.dme-patient-name {
  font-size: 1rem;
}

.dme-patient-ipp {
  font-size: 0.8rem;
}

.dme-patient-meta .dme-meta-label {
  display: inline-block;
  min-width: 70px;
  font-weight: 600;
  color: #64748b;
}

.dme-patient-meta .dme-meta-value {
  color: #0f172a;
}

.dme-allergy-alert {
  font-size: 0.78rem;
}

.dme-ai-card {
  border: none;
  background: #ffffff;
}

.dme-ai-badge {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(234, 179, 8, 0.12);
  color: #d97706;
  font-size: 1rem;
}

.dme-ai-title {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #854d0e;
}

.dme-ai-text {
  line-height: 1.5;
}

.dme-tabs {
  flex-wrap: wrap;
}

.dme-tab-content {
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.dme-section-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: #0f172a;
}

.dme-info-table td {
  padding: 0.35rem 0.25rem;
  border-top: none;
}

.dme-info-label {
  width: 45%;
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
}

.dme-info-value {
  font-size: 0.82rem;
  color: #0f172a;
}

.dme-skeleton-card {
  border-radius: 12px;
}

.dme-skeleton-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  margin: 0 auto;
}

.dme-skeleton-line {
  height: 14px;
  border-radius: 999px;
}

.dme-skeleton-line.short {
  width: 60%;
  margin: 0 auto;
}

.dme-skeleton-line.tall {
  height: 32px;
}

.dme-error {
  border-radius: 12px;
}

.dme-error-icon {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(220, 38, 38, 0.08);
  color: #b91c1c;
}

.shadow-xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.custom-tabs .nav-link {
  color: #6c757d;
  border-radius: 5px;
  font-weight: 500;
  margin-right: 5px;
  border: 1px solid #dee2e6;
  padding: 0.5rem 1rem;
}

.custom-tabs .nav-link.active {
  background-color: var(--clr-main) !important;
  color: white !important;
  border-color: var(--clr-main);
}

.timeline-body {
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.02);
}

.italic {
  font-style: italic;
}

.border-left-primary {
  border-left: 4px solid #007bff !important;
}

/* Skeleton Loader Animation */
@keyframes skeleton-loading {
  0% {
    background-position: -200px 0;
  }

  100% {
    background-position: calc(200px + 100%) 0;
  }
}

.skeleton-loader {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200px 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: 4px;
}

/* Error State Styling */
.alert-danger {
  border-left: 4px solid #dc3545;
}

.alert-danger .alert-heading {
  color: #721c24;
  font-weight: 600;
}

/* Improved Card Styling */
.card {
  border-radius: 8px;
  transition: box-shadow 0.3s ease;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

/* Avatar Box Enhancement */
.avatar-box {
  transition: transform 0.3s ease;
}

.avatar-box:hover {
  transform: scale(1.05);
}

/* Tab Navigation Enhancement */
.custom-tabs .nav-link {
  transition: all 0.3s ease;
}

.custom-tabs .nav-link:hover:not(.active) {
  background-color: #f8f9fa;
  border-color: var(--clr-main);
  color: var(--clr-main);
}

/* Modals & formulaires : meilleure lisibilité */
/* Forcer le modal visible, au-dessus du layout, et surtout cliquable (le backdrop ne doit pas bloquer les clics) */
::v-deep .modal {
  z-index: 9999 !important;
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  pointer-events: none !important;
  /* le modal ne capture pas les clics, seul le .modal-dialog oui */
}

::v-deep .modal .modal-dialog {
  pointer-events: auto !important;
  /* zone cliquable = uniquement la boîte du formulaire */
  margin-top: 4rem;
  position: relative;
  z-index: 10000 !important;
}

::v-deep .modal.show,
::v-deep .modal.fade.show {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
}

/* Supprimer toute opacité sur la boîte du formulaire pour qu’elle reste bien lisible */
::v-deep .modal.show .modal-dialog,
::v-deep .modal.show .modal-content {
  opacity: 1 !important;
}

/* Le backdrop ne doit jamais intercepter les clics ni être visible (pas d’opacité par-dessus) */
::v-deep .modal-backdrop {
  z-index: 9998 !important;
  position: fixed !important;
  pointer-events: none !important;
  background: transparent !important;
  opacity: 0 !important;
  visibility: hidden !important;
}

::v-deep .modal-backdrop.show {
  opacity: 0 !important;
  visibility: hidden !important;
}

::v-deep .modal-content {
  pointer-events: auto !important;
  opacity: 1 !important;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.32);
  background-color: #ffffff;
}

/* Harmoniser les en-têtes de modals avec la charte */
::v-deep .modal-header.bg-success,
::v-deep .modal-header.bg-info,
::v-deep .modal-header.bg-danger {
  background-image: linear-gradient(120deg, var(--clr-main), #0b4ea2);
  border-top-left-radius: 14px;
  border-top-right-radius: 14px;
  border-bottom: none;
}

::v-deep .modal-title {
  font-size: 0.95rem;
  font-weight: 600;
}

::v-deep .modal-body {
  background-color: #ffffff;
}

::v-deep .modal-footer {
  background-color: #f9fafb;
  border-top: 1px solid rgba(226, 232, 240, 0.9);
  border-bottom-left-radius: 14px;
  border-bottom-right-radius: 14px;
}

/* Champs des formulaires dans les modals */
::v-deep .modal-body .form-control,
::v-deep .modal-body .custom-file-input,
::v-deep .modal-body .custom-file-label {
  border-radius: 8px;
  border-color: rgba(148, 163, 184, 0.7);
  font-size: 0.84rem;
}

::v-deep .modal-body .form-control:focus {
  border-color: var(--clr-main);
  box-shadow: 0 0 0 0.15rem rgba(2, 132, 199, 0.18);
}

::v-deep .modal-body label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
}

/* Backdrop déjà géré plus haut : transparent, invisible, sans intercepter les clics */

/* Boutons verts harmonisés sur var(--clr-main) */
::v-deep .btn-success {
  background-color: var(--clr-main) !important;
  border-color: var(--clr-main) !important;
}

::v-deep .btn-success:hover,
::v-deep .btn-success:focus {
  background-color: #01244f !important;
  border-color: #01244f !important;
}

::v-deep .btn-outline-success {
  color: var(--clr-main) !important;
  border-color: var(--clr-main) !important;
}

::v-deep .btn-outline-success:hover,
::v-deep .btn-outline-success:focus {
  background-color: var(--clr-main) !important;
  color: #ffffff !important;
  border-color: var(--clr-main) !important;
}

/* Fond gris interne des sections dans les modales (bg-light) → blanc propre */
::v-deep .bg-light {
  background-color: #ffffff !important;
}

/* ===== MedKey AI Analytics Panel - Stats ===== */
.dme-ai-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 4px;
  border-right: 1px solid rgba(148, 163, 184, 0.2);
}

.dme-ai-stat:last-child {
  border-right: none;
}

.dme-ai-stat-value {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.1;
}

.dme-ai-stat-label {
  font-size: 0.6rem;
  text-transform: uppercase;
  color: #94a3b8;
  letter-spacing: 0.04em;
  margin-top: 2px;
}
</style>
