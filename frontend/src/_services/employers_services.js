/**Import des modules néccessaires */
import Axios from "./caller.services";

let getAllEmployers = (params) => {
  return Axios.get("/employers", { params: params || {} });
};

let getSearchEmployers = (request) => {
  // Recherche
  return Axios.get("/employers/search/" + request);
};

let getEmployer = (id) => {
  return Axios.get("/employers/" + id);
};

let getEmployers = (employer) => {
  return Axios.get("/employers/" + employer.id, employer);
};

let addEmployers = (credentials) => {
  return Axios.post("/employers", credentials);
};

let updateEmployer = (employer) => {
  return Axios.put("/employers/" + employer.uuid, employer);
};

let deleteEmployer = (uuid) => {
  return Axios.delete("/employers/" + uuid);
};

let storeAccount = (uuid, data) => {
  return Axios.post(`/employers/${uuid}/account`, data);
};

let getRevisions = (uuid) => {
  return Axios.get(`/employers/${uuid}/revisions`);
};

let getDocuments = (uuid) => {
  return Axios.get(`/employers/${uuid}/documents`);
};

let uploadDocument = (uuid, data) => {
  return Axios.post(`/employers/${uuid}/documents`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

let deleteDocument = (uuid) => {
  return Axios.delete(`/employer-documents/${uuid}`);
};

let getEmployerRevisions = (uuid) => {
  return Axios.get("/employers/" + uuid + "/revisions");
};

// --- Habilitations ---
let getHabilitations = (employer_id) => {
  return Axios.get("/habilitations", { params: { employer_id } });
};
let addHabilitation = (data) => {
  return Axios.post("/habilitations", data);
};
let deleteHabilitation = (uuid) => {
  return Axios.delete("/habilitations/" + uuid);
};

// --- Skills ---
let getSkills = (employer_id) => {
  return Axios.get("/skills", { params: { employer_id } });
};
let addSkill = (data) => {
  return Axios.post("/skills", data);
};
let deleteSkill = (uuid) => {
  return Axios.delete("/skills/" + uuid);
};

export const employerService = {
  getAllEmployers,
  getSearchEmployers,
  getEmployer,
  getEmployers,
  addEmployers,
  updateEmployer,
  deleteEmployer,
  getRevisions,
  storeAccount,
  getDocuments,
  uploadDocument,
  deleteDocument,
  getEmployerRevisions,
  getHabilitations,
  addHabilitation,
  deleteHabilitation,
  getSkills,
  addSkill,
  deleteSkill,
};
