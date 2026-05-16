import Axios from "./caller.services";

let getAllStructures = () => {
  return Axios.get("/salary-structures");
};

let getStructure = (uuid) => {
  return Axios.get("/salary-structures/" + uuid);
};

let addStructure = (data) => {
  return Axios.post("/salary-structures", data);
};

let updateStructure = (uuid, data) => {
  return Axios.put("/salary-structures/" + uuid, data);
};

let deleteStructure = (uuid) => {
  return Axios.delete("/salary-structures/" + uuid);
};

export const salaryStructureService = {
  getAllStructures,
  getStructure,
  addStructure,
  updateStructure,
  deleteStructure,
};
