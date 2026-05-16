/**Import des modules néccessaires */
import Axios from "./caller.services";

let getAllContrats = (params) => {
  return Axios.get("/contrats", { params: params || {} });
};

let getContrat = (id) => {
  return Axios.get("/contrats/" + id);
};

let getContrats = (params) => {
  return Axios.get("/contrats", { params });
};

let addContrat = (data) => {
  return Axios.post("/contrats", data);
};

let updateContrat = (contrat) => {
  return Axios.put("/contrats/" + contrat.uuid, contrat);
};

let deleteContrat = (uuid) => {
  return Axios.delete("/contrats/" + uuid);
};

let getContratss = (employerId) => {
  return Axios.get("/contrat?employerId=" + employerId);
};

export const contratService = {
  getAllContrats,
  getContrat,
  getContrats,
  addContrat,
  updateContrat,
  deleteContrat,
  getContratss,
};
