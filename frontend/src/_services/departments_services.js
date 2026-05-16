/**Import des modules néccessaires */
import Axios from "./caller.services";

let getAllDepartments = (params = {}) => {
  return Axios.get("/administration/departments", { params });
};

let getDepartment = (id) => {
  return Axios.get("/departments/" + id);
};

let getDepartments = (department) => {
  return Axios.get("/departments/" + department.id, department);
};

let addDepartments = (credentials) => {
  return Axios.post("/departments", credentials);
};

let updateDepartment = (department) => {
  const identifier = department.uuid || department.id;
  return Axios.put("/departments/" + identifier, department);
};

let deleteDepartment = (identifier) => {
  return Axios.delete("/departments/" + identifier);
};

// const getPaymentsByDepartment = (departmentId) => {
//   return Axios.get(`/departments/${departmentId}/payment`);
// };

export const departmentService = {
  getAllDepartments,
  getDepartment,
  getDepartments,
  addDepartments,
  updateDepartment,
  deleteDepartment,
};
