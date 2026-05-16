/**Import des modules nécessaires */
import Axios from "./caller.services";

let getAllTypeVacations = (params) => {
  return Axios.get("/type_vacations", { params });
};

let createTypeVacation = (data) => {
  return Axios.post("/type_vacations", data);
};

export const typeVacationService = {
  getAllTypeVacations,
  createTypeVacation,
};

