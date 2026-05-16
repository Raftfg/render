/**Import des modules néccessaires */
import Axios from "./caller.services";

let getAllServices = (params = {}) => {
  return Axios.get("/services", { params });
};

let getService = (id) => {
  return Axios.get("/services/" + id);
};

let getServices = (service) => {
  return Axios.get("/services/" + service.id, service);
};

let addServices = (credentials) => {
  return Axios.post("/services", credentials);
};

let updateService = (service) => {
  const identifier = service.uuid || service.id;
  return Axios.put("/services/" + identifier, service);
};

let deleteService = (identifier) => {
  return Axios.delete("/services/" + identifier);
};

// const getPaymentsByService = (serviceId) => {
//   return Axios.get(`/services/${serviceId}/payment`);
// };

export const serviceService = {
  getAllServices,
  getService,
  getServices,
  addServices,
  updateService,
  deleteService,
};
