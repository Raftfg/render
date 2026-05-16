/**Import des modules néccessaires */
import Axios from "./caller.services";

let getAllSanctions = (params) => {
  return Axios.get("/sanctions", { params: params || {} });
};

let getSanction = (uuid) => {
  return Axios.get("/sanctions/" + uuid);
};

let addSanction = (data) => {
  return Axios.post("/sanctions", data);
};

let updateSanction = (uuid, data) => {
  return Axios.put("/sanctions/" + uuid, data);
};

let deleteSanction = (uuid) => {
  return Axios.delete("/sanctions/" + uuid);
};

export const disciplinaryService = {
  getAllSanctions,
  getSanction,
  addSanction,
  updateSanction,
  deleteSanction,
};
