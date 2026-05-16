<template>
  <section class="container-scroller">
    <div class="row">
      <div class="col-md-12 grid-margin stretch-card">
        <div class="card">
          <div class="card-body position-relative">
            <!-- Overlay de chargement -->
            <div v-if="loading" class="loading-overlay">
              <div class="text-center">
                <b-spinner variant="primary" label="Chargement..."></b-spinner>
                <div class="mt-2 font-weight-bold color-blue-dark">Chargement des données...</div>
              </div>
            </div>
            <h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">
              Détail de l'employé
            </h3>
            <b-tabs content-class="mt-3">
              <b-tab title="Informations RH" active>
                <fieldset
                  class="form-group border p-3 mb-4 rounded bg-white" style="border-color: #011c61 !important;"
                >
                  <legend
                    class="w-auto px-3 text-white rounded font-weight-bold"
                    style="font-size: 14px; padding: 4px 0; background-color: #011c61 !important;"
                  >
                    Identité de l'employé
                  </legend>
                  <b-row class="mb-3">
                    <b-col md="6" class="mb-2 mb-md-0">
                      <strong class="text-muted mr-2">Nom :</strong>
                      <span
                        class="font-weight-bold text-uppercase"
                        style="word-break: break-word"
                        >{{ employer.last_name }}</span
                      >
                    </b-col>
                    <b-col md="6">
                      <strong class="text-muted mr-2">Prénom(s) :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.first_name }}</span
                      >
                    </b-col>
                  </b-row>
                  <hr class="mt-0 mb-3" />
                  <b-row class="mb-3">
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2"
                        >Date de naissance :</strong
                      >
                      <span class="font-weight-bold">{{
                        employer.date_birth
                      }}</span>
                    </b-col>
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2"
                        >Lieu de naissance :</strong
                      >
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.birthplace }}</span
                      >
                    </b-col>
                    <b-col lg="4">
                      <strong class="text-muted mr-2">Sexe :</strong>
                      <span class="font-weight-bold text-capitalize">{{
                        employer.sex
                      }}</span>
                    </b-col>
                  </b-row>
                  <hr class="mt-0 mb-3" />
                  <b-row class="mb-3">
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Nationalité :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.nationality }}</span
                      >
                    </b-col>
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2"
                        >Sit. Matrimoniale :</strong
                      >
                      <span class="font-weight-bold text-capitalize">{{
                        employer.marital_status
                      }}</span>
                    </b-col>
                    <b-col lg="4">
                      <strong class="text-muted mr-2">Pers. en charge :</strong>
                      <span class="font-weight-bold text-capitalize">{{
                        employer.charge
                      }}</span>
                    </b-col>
                  </b-row>
                  <hr class="mt-0 mb-3" />
                  <b-row>
                    <b-col lg="3" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">IFU :</strong>
                      <span
                        class="font-weight-bold"
                        style="word-break: break-word"
                        >{{ employer.ifu }}</span
                      >
                    </b-col>
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">NPI :</strong>
                      <span
                        class="font-weight-bold"
                        style="word-break: break-word"
                        >{{ employer.npi }}</span
                      >
                    </b-col>
                    <b-col lg="5">
                      <strong class="text-muted mr-2"
                        >Sécurité sociale :</strong
                      >
                      <span
                        class="font-weight-bold"
                        style="word-break: break-word"
                        >{{ employer.social_security_number }}</span
                      >
                    </b-col>
                  </b-row>
                </fieldset>

                <fieldset
                  class="form-group border p-3 mb-4 rounded bg-white" style="border-color: #011c61 !important;"
                >
                  <legend
                    class="w-auto px-3 text-white rounded font-weight-bold"
                    style="font-size: 14px; padding: 4px 0; background-color: #011c61 !important;"
                  >
                    Coordonnées et Contacts
                  </legend>
                  <b-row class="mb-3">
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Email :</strong>
                      <span
                        class="font-weight-bold text-lowercase"
                        style="word-break: break-all"
                        >{{ employer.email }}</span
                      >
                    </b-col>
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Adresse :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.address }}</span
                      >
                    </b-col>
                    <b-col lg="4">
                      <strong class="text-muted mr-2">Téléphone :</strong>
                      <span class="font-weight-bold text-capitalize">{{
                        employer.phone_number
                      }}</span>
                    </b-col>
                  </b-row>
                  <hr class="mt-0 mb-3" />
                  <b-row>
                    <b-col lg="6" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2"
                        >Pers. à contacter :</strong
                      >
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.urgency_name }}</span
                      >
                    </b-col>
                    <b-col lg="6">
                      <strong class="text-muted mr-2"
                        >Numéro d'urgence :</strong
                      >
                      <span class="font-weight-bold text-capitalize">{{
                        employer.urgency_phone
                      }}</span>
                    </b-col>
                  </b-row>
                </fieldset>

                <fieldset
                  class="form-group border p-3 rounded bg-white" style="border-color: #011c61 !important;"
                >
                  <legend
                    class="w-auto px-3 text-white rounded font-weight-bold"
                    style="font-size: 14px; padding: 4px 0; background-color: #011c61 !important;"
                  >
                    Contrat de travail
                  </legend>
                  <b-row class="mb-3">
                    <b-col lg="5" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Département :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.department }}</span
                      >
                    </b-col>
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Service :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.service }}</span
                      >
                    </b-col>
                    <b-col lg="2">
                      <strong class="text-muted mr-2">Fonction :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.function }}</span
                      >
                    </b-col>
                    <b-col lg="3">
                      <strong class="text-muted mr-2">Spécialité :</strong>
                      <span
                        class="font-weight-bold text-capitalize"
                        style="word-break: break-word"
                        >{{ employer.specialty || '-' }}</span
                      >
                    </b-col>
                  </b-row>
                  <hr class="mt-0 mb-3" />
                  <b-row class="mb-3">
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Type de contrat :</strong>
                      <span class="font-weight-bold text-uppercase">{{
                        employer.contract_type
                      }}</span>
                    </b-col>
                    <b-col lg="4" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Embauché le :</strong>
                      <span class="font-weight-bold">{{
                        employer.hire_date
                      }}</span>
                    </b-col>
                    <b-col lg="4">
                      <strong class="text-muted mr-2">Fin prévue :</strong>
                      <span class="font-weight-bold">{{
                        employer.termination_date
                      }}</span>
                    </b-col>
                  </b-row>
                  <hr class="mt-0 mb-3" />
                  <b-row>
                    <b-col lg="3" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Durée :</strong>
                      <span class="font-weight-bold text-capitalize"
                        >{{ employer.contract_lenght }} mois</span
                      >
                    </b-col>
                    <b-col lg="3" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Salaire :</strong>
                      <span class="font-weight-bold text-capitalize"
                        >{{ employer.salary }} FCFA</span
                      >
                    </b-col>
                    <b-col lg="3" class="mb-2 mb-lg-0">
                      <strong class="text-muted mr-2">Statut :</strong>
                      <b-badge
                        :variant="
                          (employer.employment_status || '').toLowerCase() === 'actif'
                            ? 'primary'
                            : 'danger'
                        "
                      >
                        <span class="text-uppercase">{{
                          employer.employment_status
                        }}</span>
                      </b-badge>
                    </b-col>
                    <b-col lg="3" class="d-flex align-items-center">
                      <strong class="text-muted mr-2">Rôle(s) :</strong>
                      <span
                        class="font-weight-bold text-uppercase text-primary mr-2"
                        style="word-break: break-word"
                      >
                        {{
                          account.roles.length > 0
                            ? account.roles.join(", ")
                            : "Aucun rôle"
                        }}
                      </span>
                      <b-button size="sm" variant="outline-primary" @click="$bvModal.show('modal-manage-account')" class="py-0 px-2">
                        <i class="mdi mdi-account-cog"></i> Gérer
                      </b-button>
                    </b-col>
                  </b-row>
                </fieldset>
              </b-tab>

              <b-tab title="Historique des Contrats">
                <div class="mt-4 p-3 bg-light rounded text-center" v-if="!employer.contracts || employer.contracts.length === 0">
                  <p class="mb-0 text-muted">
                    Aucun contrat enregistré pour cet employé.
                  </p>
                </div>
                <div class="table-responsive mt-3" v-else>
                  <table class="table table-striped table-bordered text-center">
                    <thead style="background-color: #f8f9fa;">
                      <tr>
                        <th>Type de contrat</th>
                        <th>Date de début</th>
                        <th>Date de fin</th>
                        <th>Salaire</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="contrat in employer.contracts" :key="contrat.id">
                        <td class="font-weight-bold text-uppercase">{{ contrat.contract_type || contrat.employment_type || '-' }}</td>
                        <td>{{ formatDate(contrat.employment_start_date) }}</td>
                        <td>{{ formatDate(contrat.employment_end_date) || '-' }}</td>
                        <td>{{ contrat.salary ? contrat.salary + ' FCFA' : '-' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </b-tab>

              <b-tab title="Historique">
                <div
                  class="mt-4 p-3 bg-light rounded text-center"
                  v-if="revisions.length === 0"
                >
                  <p class="mb-0 text-muted">
                    Aucun historique disponible pour cet employé.
                  </p>
                </div>
                <div class="table-responsive mt-3" v-else>
                  <table class="table table-striped table-bordered text-center">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Champs modifié</th>
                        <th>Ancienne valeur</th>
                        <th>Nouvelle valeur</th>
                        <th>Modifié par</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="rev in revisions" :key="rev.id">
                        <td>{{ formatDate(rev.created_at) }}</td>
                        <td>{{ revisionFieldLabel(rev.key) }}</td>
                        <td>{{ rev.old_value }}</td>
                        <td>{{ rev.new_value }}</td>
                        <td>{{ revisionModifierLabel(rev) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </b-tab>

              <b-tab title="Dossier Numérique">
                <div class="d-flex justify-content-between align-items-center mt-3 mb-3">
                  <h5 class="mb-0">Documents de l'employé</h5>
                  <b-button variant="primary" size="sm" @click="$bvModal.show('modal-upload-doc')" style="background-color: #011c61; border-color: #011c61;">
                    <i class="mdi mdi-upload mr-1"></i> Ajouter un document
                  </b-button>
                </div>

                <div v-if="loadingDocs" class="text-center p-5">
                   <b-spinner label="Chargement..." variant="primary"></b-spinner>
                </div>

                <div v-else-if="documents.length === 0" class="text-center p-5 bg-light rounded shadow-sm border">
                  <i class="mdi mdi-file-document-outline mdi-48px text-muted"></i>
                  <p class="mt-2 text-muted">Aucun document dans le dossier numérique.</p>
                </div>

                <div v-else class="table-responsive">
                  <table class="table table-hover table-bordered border">
                    <thead style="background-color: #f8f9fa;">
                      <tr>
                        <th>Titre</th>
                        <th>Type</th>
                        <th>Nom du fichier</th>
                        <th>Taille</th>
                        <th>Date d'ajout</th>
                        <th class="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="doc in documents" :key="doc.uuid">
                        <td class="font-weight-bold">{{ doc.title }}</td>
                        <td>
                          <b-badge variant="light" class="text-capitalize">{{ doc.type || 'Autre' }}</b-badge>
                        </td>
                        <td class="text-muted small">{{ doc.file_name }}</td>
                        <td>{{ formatSize(doc.file_size) }}</td>
                        <td>{{ formatDate(doc.created_at) }}</td>
                        <td class="text-center">
                          <div class="btn-group btn-group-sm">
                            <b-button variant="info" size="sm" @click="downloadDoc(doc.uuid)" title="Télécharger">
                              <i class="mdi mdi-download"></i>
                            </b-button>
                            <b-button variant="danger" size="sm" @click="deleteDoc(doc.uuid)" title="Supprimer">
                              <i class="mdi mdi-delete"></i>
                            </b-button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Modal Upload -->
                <b-modal id="modal-upload-doc" title="Ajouter un document" hide-footer centered>
                  <b-form @submit.prevent="uploadDoc">
                    <b-form-group label="Titre du document *">
                      <b-form-input v-model="newDoc.title" required placeholder="Ex: Diplôme d'Etat"></b-form-input>
                    </b-form-group>

                    <b-form-group label="Type de document">
                      <b-form-select v-model="newDoc.type" :options="docTypes"></b-form-select>
                    </b-form-group>

                    <b-form-group label="Fichier *">
                      <b-form-file
                        v-model="newDoc.file"
                        placeholder="Choisir un fichier ou le glisser ici..."
                        drop-placeholder="Déposer ici..."
                        required
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      ></b-form-file>
                      <small class="text-muted text-italic">Extensions acceptées: PDF, JPG, PNG, DOC (Max 10MB)</small>
                    </b-form-group>

                    <div class="d-flex justify-content-end mt-4">
                      <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-upload-doc')">Annuler</b-button>
                      <b-button type="submit" variant="primary" :disabled="uploadingDoc" style="background-color: #011c61; border-color: #011c61;">
                        <b-spinner small v-if="uploadingDoc" class="mr-1"></b-spinner>
                        {{ uploadingDoc ? 'Envoi...' : 'Télécharger' }}
                      </b-button>
                    </div>
                  </b-form>
                </b-modal>
              </b-tab>

              <b-tab title="Habilitations & Compétences">
                <div class="row mt-4">
                  <!-- Habilitations -->
                  <div class="col-md-6">
                    <div class="card shadow-sm mb-4" style="border-top: 3px solid #011c61;">
                      <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                          <h5 class="card-title mb-0">Habilitations & Certifications</h5>
                          <b-button size="sm" variant="outline-primary" @click="$bvModal.show('modal-add-habilitation')" style="color: #011c61; border-color: #011c61;">
                            <i class="mdi mdi-plus"></i> Ajouter
                          </b-button>
                        </div>
                        <ul class="list-group list-group-flush" v-if="habilitations.length > 0">
                          <li class="list-group-item px-0 d-flex justify-content-between align-items-center" v-for="hab in habilitations" :key="hab.uuid">
                            <div>
                              <div class="font-weight-bold">{{ hab.name }}</div>
                              <small class="text-muted">Délivré par: {{ hab.issuer || 'Non spécifié' }}</small>
                            </div>
                            <div class="text-right">
                              <div><b-badge :variant="habValidityVariant(hab.valid_until)">Exp: {{ formatDate(hab.valid_until) || 'Illimité' }}</b-badge></div>
                              <a href="javascript:void(0)" class="text-danger small" @click="removeHabilitation(hab.uuid)"><i class="mdi mdi-delete"></i> Supprimer</a>
                            </div>
                          </li>
                        </ul>
                        <div v-else class="text-center p-3 text-muted">
                          <p class="mb-0">Aucune habilitation enregistrée.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Skills -->
                  <div class="col-md-6">
                    <div class="card shadow-sm mb-4" style="border-top: 3px solid #011c61;">
                      <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                          <h5 class="card-title mb-0">Compétences Professionnelles</h5>
                          <b-button size="sm" variant="outline-primary" @click="$bvModal.show('modal-add-skill')" style="color: #011c61; border-color: #011c61;">
                            <i class="mdi mdi-plus"></i> Ajouter
                          </b-button>
                        </div>
                        <div class="table-responsive" v-if="skills.length > 0">
                           <table class="table table-sm">
                             <tbody>
                               <tr v-for="sk in skills" :key="sk.uuid">
                                 <td class="font-weight-bold">{{ sk.name }}</td>
                                 <td class="text-right">
                                   <b-badge :variant="skillLevelVariant(sk.level)">{{ skillLevelLabel(sk.level) }}</b-badge>
                                   <b-button variant="link" size="sm" class="text-danger p-0 ml-2" @click="removeSkill(sk.uuid)"><i class="mdi mdi-close-circle"></i></b-button>
                                 </td>
                               </tr>
                             </tbody>
                           </table>
                        </div>
                        <div v-else class="text-center p-3 text-muted">
                          <p class="mb-0">Aucune compétence enregistrée.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Modals Habilitation & Skills -->
                <b-modal id="modal-add-habilitation" title="Ajouter une habilitation" hide-footer centered>
                  <b-form @submit.prevent="saveHabilitation">
                    <b-form-group label="Nom de la certification / habilitation *">
                      <b-form-input v-model="newHab.name" required></b-form-input>
                    </b-form-group>
                    <b-form-group label="Organisme délivreur">
                      <b-form-input v-model="newHab.issuer"></b-form-input>
                    </b-form-group>
                    <b-form-group label="Valide jusqu'au">
                      <b-form-input type="date" v-model="newHab.valid_until"></b-form-input>
                    </b-form-group>
                    <div class="d-flex justify-content-end mt-4">
                      <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-add-habilitation')">Annuler</b-button>
                      <b-button type="submit" variant="primary" :disabled="savingHab" style="background-color: #011c61; border-color: #011c61;">
                        <b-spinner small v-if="savingHab" class="mr-1"></b-spinner> Enregistrer
                      </b-button>
                    </div>
                  </b-form>
                </b-modal>

             

                <b-modal id="modal-add-skill" title="Ajouter une compétence" hide-footer centered>
                  <b-form @submit.prevent="saveSkill">
                    <b-form-group label="Nom de la compétence *">
                      <b-form-input v-model="newSkill.name" required placeholder="Ex: Informatique, Réanimation, etc."></b-form-input>
                    </b-form-group>
                    <b-form-group label="Niveau *">
                      <b-form-select v-model="newSkill.level" :options="skillLevels" required></b-form-select>
                    </b-form-group>
                    <div class="d-flex justify-content-end mt-4">
                      <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-add-skill')">Annuler</b-button>
                      <b-button type="submit" variant="primary" :disabled="savingSkill" style="background-color: #011c61; border-color: #011c61;">
                        <b-spinner small v-if="savingSkill" class="mr-1"></b-spinner> Enregistrer
                      </b-button>
                    </div>
                  </b-form>
                </b-modal>

                <!-- Modal Gestion de Compte -->
                <b-modal id="modal-manage-account" :title="account.id ? 'Modifier l\'accès utilisateur' : 'Créer un accès utilisateur'" hide-footer centered size="md">
                  <b-form @submit.prevent="saveAccount">
                    <p class="text-muted small mb-4">
                      Configurez l'accès au système pour cet employé. S'il n'a pas encore de compte, un nouvel utilisateur sera créé.
                    </p>
                    
                    <b-form-group label="Email de connexion *">
                      <b-form-input type="email" v-model="account.email" required placeholder="email@exemple.com"></b-form-input>
                    </b-form-group>

                    <b-form-group label="Mot de passe">
                      <b-form-input type="password" v-model="account.password" :placeholder="account.id ? 'Laisser vide pour ne pas changer' : 'Minimum 6 caractères'"></b-form-input>
                      <small class="text-muted" v-if="account.id">Ne remplissez ce champ que si vous souhaitez réinitialiser le mot de passe.</small>
                    </b-form-group>

                    <b-form-group label="Rôles / Permissions *">
                      <b-form-checkbox-group
                        v-model="account.roles"
                        :options="allRoles"
                        stacked
                        class="mt-2"
                      ></b-form-checkbox-group>
                    </b-form-group>

                    <div class="d-flex justify-content-end mt-4 pt-3 border-top">
                      <b-button variant="secondary" class="mr-2" @click="$bvModal.hide('modal-manage-account')">Annuler</b-button>
                      <b-button type="submit" variant="primary" :disabled="savingAccount" style="background-color: #011c61; border-color: #011c61;">
                        <b-spinner small v-if="savingAccount" class="mr-1"></b-spinner> Enregistrer l'accès
                      </b-button>
                    </div>
                  </b-form>
                </b-modal>
              </b-tab>
            </b-tabs>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<script>
import Vue from "vue";
import VueFormWizard from "vue-form-wizard";
import "vue-form-wizard/dist/vue-form-wizard.min.css";
import { employerService, roleService } from "@/_services";

import { useToast, POSITION } from "vue-toastification";

Vue.use(VueFormWizard);
export default {
  name: "employer-detail",
  props: ["uuid"],
  data() {
    return {
      // Loading states
      loading: false,
      loadingDocs: false,
      savingAccount: false,
      uploadingDoc: false,
      savingHab: false,
      savingSkill: false,

      employer: {
        uuid: "",
        services_id: null,
        departments_id: null,
        assurances_id: null,
        last_name: "",
        first_name: "",
        phone_number: "",
        address: "",
        hire_date: "",
        email: "",
        date_birth: "",
        social_security_number: "",
        employment_status: "actif",
        termination_date: "",
        ifu: "",
        nationality: "Béninoise",
        birthplace: "",
        charge: "",
        npi: "",
        urgency_name: "",
        urgency_phone: "",
        father_name: "",
        mother_name: "",
        function: "",
        specialty: "",
        contract_type: "",
        salary: "",
        work_time: "",
        contract_lenght: "",
        motif: "",
        sex: "Masculin",
        marital_status: "",
        user: null,
        service: "",
        department: "",
        contracts: []
      },

      allRoles: [],
      account: {
        email: "",
        password: "",
        roles: [],
      },
      revisions: [],
      
      // Dossier Numérique
      documents: [],
      newDoc: {
        title: "",
        type: "autre",
        file: null
      },
      docTypes: [
        { value: 'diplome', text: 'Diplôme' },
        { value: 'identite', text: 'Pièce d\'identité' },
        { value: 'contrat', text: 'Contrat de travail' },
        { value: 'cv', text: 'CV' },
        { value: 'certification', text: 'Certification' },
        { value: 'autre', text: 'Autre document' }
      ],

      // Habilitations & Skills
      habilitations: [],
      skills: [],
      newHab: { name: "", issuer: "", valid_until: "" },
      newSkill: { name: "", level: "beginner" },
      skillLevels: [
        { value: 'beginner', text: 'Débutant' },
        { value: 'intermediate', text: 'Intermédiaire' },
        { value: 'advanced', text: 'Avancé' },
        { value: 'expert', text: 'Expert' }
      ]
    };
  },
  watch: {
    uuid: {
      handler: "refreshAll",
      immediate: true
    }
  },
  filters: {
    capitalizeFirstLetter(value) {
      if (value && value.length > 0) {
        return value.charAt(0).toUpperCase() + value.slice(1);
      }
      return value;
    },
  },
  methods: {
    refreshAll() {
      if (!this.uuid) return;
      this.fetchEmployerDetails();
      this.fetchAllRoles();
      this.fetchRevisions();
      this.fetchDocuments();
      this.fetchHabilitations();
      this.fetchSkills();
      this.fetchRoles();
    },
    fetchEmployerDetails() {
      this.loading = true;
      employerService.getEmployer(this.uuid).then((res) => {
        const data = res.data.data;
        this.employer = { 
          ...this.employer, 
          ...data,
          uuid: this.uuid 
        };
        
        // Mappage des noms de service et département pour l'affichage
        this.employer.service = data.service ? data.service.name : "";
        this.employer.department = data.department ? data.department.name : "";

        // Setup account info if user exists
        if (this.employer.email) {
          this.account.email = this.employer.email;
        }
        if (data.user) {
          this.account.email = data.user.email;
          if (data.user.roles) {
            this.account.roles = data.user.roles.map((r) => r.name);
          }
        }
      }).catch(err => {
        console.error("Erreur chargement détails employé:", err);
        this.$toast.error("Impossible de charger les détails de l'employé.");
      }).finally(() => {
        this.loading = false;
      });
    },
    fetchAllRoles() {
      roleService
        .getAllRoles()
        .then((res) => {
          this.allRoles = res.data.data;
        })
        .catch((err) => console.log(err));
    },
    fetchRevisions() {
      employerService
        .getRevisions(this.uuid)
        .then((res) => {
          this.revisions = res.data.data;
        })
        .catch((err) => console.log(err));
    },
    revisionFieldLabel(key) {
      const labels = {
        first_name: "Prénom",
        last_name: "Nom",
        date_birth: "Date de naissance",
        birthplace: "Lieu de naissance",
        sex: "Sexe",
        nationality: "Nationalité",
        marital_status: "Situation matrimoniale",
        charge: "Personne(s) en charge",
        ifu: "Numéro IFU",
        npi: "N° identification personnelle",
        social_security_number: "N° sécurité sociale",
        phone_number: "Téléphone",
        email: "Email",
        address: "Adresse",
        urgency_name: "Contact urgence (nom)",
        urgency_phone: "Contact urgence (tél)",
        father_name: "Nom du père",
        mother_name: "Nom de la mère",
        function: "Fonction / Poste",
        contract_type: "Type de contrat",
        hire_date: "Date d'embauche",
        termination_date: "Date de fin",
        contract_lenght: "Durée contrat",
        salary: "Salaire",
        employment_status: "Statut",
        services_id: "Service",
        departments_id: "Département",
      };
      return labels[key] || key;
    },
    revisionModifierLabel(rev) {
      if (!rev.user_id) return "Système";
      if (rev.user && (rev.user.name || rev.user.email)) {
        return rev.user.name || rev.user.email;
      }
      return "Utilisateur #" + rev.user_id;
    },
    saveAccount() {
      this.savingAccount = true;
      employerService
        .storeAccount(this.uuid, this.account)
        .then((res) => {
          this.$toast.info("Droits d'accès enregistrés avec succès !", {
            position: POSITION.TOP_RIGHT,
            timeout: 3000,
            style: {
              backgroundColor: '#011c61',
            },
          });
          this.fetchEmployerDetails(); // Refresh
        })
        .catch((err) => {
          let msg = "Erreur lors de l'enregistrement.";
          if (err.response && err.response.data && err.response.data.message) {
            msg = err.response.data.message;
          }
          this.$toast.error(msg, {
            position: POSITION.TOP_RIGHT,
            timeout: 4000,
          });
        })
        .finally(() => {
          this.savingAccount = false;
        });
    },
    formatDate(dateStr) {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      return date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },

    // Dossier Numérique Methods
    fetchDocuments() {
      this.loadingDocs = true;
      employerService
        .getDocuments(this.uuid)
        .then((res) => {
          this.documents = res.data.data;
        })
        .catch((err) => console.log(err))
        .finally(() => {
          this.loadingDocs = false;
        });
    },
    uploadDoc() {
      if (!this.newDoc.file) return;
      this.uploadingDoc = true;

      const formData = new FormData();
      formData.append("title", this.newDoc.title);
      formData.append("type", this.newDoc.type);
      formData.append("file", this.newDoc.file);

      employerService
        .uploadDocument(this.uuid, formData)
        .then((res) => {
          this.$toast.success("Document ajouté avec succès");
          this.$bvModal.hide("modal-upload-doc");
          this.newDoc = { title: "", type: "autre", file: null };
          this.fetchDocuments();
        })
        .catch((err) => {
          this.$toast.error("Erreur lors de l'envoi du document");
        })
        .finally(() => {
          this.uploadingDoc = false;
        });
    },
    downloadDoc(uuid) {
      // Direct link to download
      const url = `http://localhost:8000/api/v1/employer-documents/${uuid}/download`;
      window.open(url, "_blank");
    },
    deleteDoc(uuid) {
      if (!confirm("Voulez-vous vraiment supprimer ce document ?")) return;
      employerService
        .deleteDocument(uuid)
        .then((res) => {
          this.$toast.success("Document supprimé");
          this.fetchDocuments();
        })
        .catch((err) => {
          this.$toast.error("Erreur lors de la suppression");
        });
    },
    formatSize(bytes) {
      if (!bytes) return "0 B";
      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    },

    // --- Habilitations ---
    fetchHabilitations() {
      employerService.getHabilitations(this.uuid).then((res) => {
        this.habilitations = res.data.data || [];
      }).catch(err => console.log(err));
    },
    saveHabilitation() {
      this.savingHab = true;
      const payload = { ...this.newHab, employer_id: this.uuid };
      employerService.addHabilitation(payload).then((res) => {
        this.$toast.success("Habilitation ajoutée !");
        this.fetchHabilitations();
        this.newHab = { name: "", issuer: "", valid_until: "" };
        this.$bvModal.hide('modal-add-habilitation');
      }).catch(err => {
        this.$toast.error("Erreur lors de l'ajout");
      }).finally(() => {
        this.savingHab = false;
      });
    },
    removeHabilitation(uuid) {
      if (!confirm("Supprimer cette habilitation ?")) return;
      employerService.deleteHabilitation(uuid).then(() => {
        this.$toast.success("Habilitation supprimée.");
        this.fetchHabilitations();
      }).catch(err => console.log(err));
    },
    habValidityVariant(dateStr) {
      if (!dateStr) return 'success';
      const expDate = new Date(dateStr);
      const today = new Date();
      if (expDate < today) return 'danger';
      const thirtyDays = new Date();
      thirtyDays.setDate(today.getDate() + 30);
      if (expDate < thirtyDays) return 'warning';
      return 'success';
    },

    // --- Skills ---
    fetchSkills() {
      employerService.getSkills(this.uuid).then((res) => {
        this.skills = res.data.data || [];
      }).catch(err => console.log(err));
    },
    saveSkill() {
      this.savingSkill = true;
      const payload = { ...this.newSkill, employer_id: this.uuid };
      employerService.addSkill(payload).then((res) => {
        this.$toast.success("Compétence ajoutée !");
        this.fetchSkills();
        this.newSkill = { name: "", level: "beginner" };
        this.$bvModal.hide('modal-add-skill');
      }).catch(err => {
        this.$toast.error("Erreur lors de l'ajout");
      }).finally(() => {
        this.savingSkill = false;
      });
    },
    removeSkill(uuid) {
      if (!confirm("Supprimer cette compétence ?")) return;
      employerService.deleteSkill(uuid).then(() => {
        this.$toast.success("Compétence supprimée.");
        this.fetchSkills();
      }).catch(err => console.log(err));
    },
    skillLevelLabel(level) {
      const mapping = {
        'beginner': 'Débutant',
        'intermediate': 'Intermédiaire',
        'advanced': 'Avancé',
        'expert': 'Expert'
      };
      return mapping[level] || level;
    },
    skillLevelVariant(level) {
      const mapping = {
        'beginner': 'secondary',
        'intermediate': 'info',
        'advanced': 'primary',
        'expert': 'success'
      };
      return mapping[level] || 'dark';
    },

    // --- Account Management ---
    fetchRoles() {
      roleService.getAllRoles().then((res) => {
        this.allRoles = res.data.data.map(r => ({ text: r.name, value: r.name }));
      }).catch(err => console.log(err));
    },
    saveAccount() {
      if (!this.account.email) {
        this.$toast.warning("L'email est requis.");
        return;
      }
      if (!this.account.id && (!this.account.password || this.account.password.length < 6)) {
        this.$toast.warning("Le mot de passe doit faire au moins 6 caractères pour un nouveau compte.");
        return;
      }
      if (this.account.roles.length === 0) {
        this.$toast.warning("Veuillez sélectionner au moins un rôle.");
        return;
      }

      this.savingAccount = true;
      employerService.storeAccount(this.uuid, this.account)
        .then((res) => {
          this.$toast.success(res.data.message || "Compte utilisateur mis à jour !");
          this.$bvModal.hide('modal-manage-account');
          this.fetchEmployerDetails(); // Refresh details to show new roles
        })
        .catch((err) => {
          console.error(err);
          const msg = err.response?.data?.message || "Erreur lors de la configuration du compte.";
          this.$toast.error(msg);
        })
        .finally(() => {
          this.savingAccount = false;
        });
    }
  },
};
</script>

<style scoped>
@import "../../../../node_modules/bootstrap-vue/dist/bootstrap-vue.css";
@import "../../../../node_modules/datatables.net-bs4/css/dataTables.bootstrap4.css";

/* .table {
  margin-top: -1rem !important;
} */

.middle {
  display: flex !important;
  align-items: center !important;
}

.vr {
  border-right: 2px solid rgb(0, 0, 0) !important;
  height: 1.5rem !important;
}

.vr-no {
  height: 1.5rem !important;
}

.form-group {
  margin-bottom: 0 !important;
}

.bg-stripped {
  background-color: #011c611a;
}

.table th,
.table td {
  padding: 0.4em 0.6em !important;
}

#confirmDeleteModal .modal-dialog {
  max-width: 500px;
  border-radius: 10px;
}

#confirmDeleteModal .modal-content {
  border: none;
  border-radius: 10px;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
}

#confirmDeleteModal .modal-header {
  background-color: #f8f9fa;
  border-radius: 10px 10px 0 0;
  border-bottom: none;
}

#confirmDeleteModal .close {
  font-size: 24px;
  color: #6c757d;
}

#confirmDeleteModal .alert {
  border-radius: 10px;
}

#confirmDeleteModal .alert p {
  margin-bottom: 0;
  font-weight: bold;
}

#confirmDeleteModal .modal-body {
  padding: 20px;
}

#confirmDeleteModal .modal-title {
  margin-bottom: 10px;
  font-size: 18px;
  font-weight: bold;
}

#confirmDeleteModal .modal-value {
  margin-bottom: 10px;
  font-size: 16px;
}

#confirmDeleteModal .modal-footer {
  border-top: none;
  background-color: #f8f9fa;
  border-radius: 0 0 10px 10px;
}

#confirmDeleteModal .btn-danger {
  background-color: #dc3545;
  border-color: #dc3545;
}

#confirmDeleteModal .btn-danger:hover,
#confirmDeleteModal .btn-danger:focus {
  background-color: #c82333;
  border-color: #bd2130;
}

.text-bold {
  font-weight: bold;
}

.btn-connexion-green {
  border: 3px solid var(--clr-main) !important;

  box-shadow: none !important;
  font-weight: 700 !important;
  /* font-size: 16px !important; */
  color: white !important;
  background-color: #011c61;
}

.btn-connexion-green:hover {
  color: #011c61 !important;
  background-color: #ffffff !important;
  border: 3px solid #011c61 !important;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  border-radius: 12px;
}
</style>
