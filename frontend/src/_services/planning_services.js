/**Import des modules nécessaires */
import Axios from "./caller.services";

let getAllWorkSchedules = (params) => {
  return Axios.get("/work-schedules", { params });
};

let getWorkSchedule = (uuid) => {
  return Axios.get("/work-schedules/" + uuid);
};

let createWorkSchedule = (data) => {
  return Axios.post("/work-schedules", data);
};

let updateWorkSchedule = (uuid, data) => {
  return Axios.put("/work-schedules/" + uuid, data);
};

let deleteWorkSchedule = (uuid) => {
  return Axios.delete("/work-schedules/" + uuid);
};

let publishWorkSchedule = (uuid) => {
  return Axios.post("/work-schedules/" + uuid + "/publish");
};

let addShift = (uuid, data) => {
  return Axios.post(`/work-schedules/${uuid}/shifts`, data);
};

let removeShift = (uuid, shiftUuid) => {
  return Axios.delete(`/work-schedules/${uuid}/shifts/${shiftUuid}`);
};

export const planningService = {
  getAllWorkSchedules,
  getWorkSchedule,
  createWorkSchedule,
  updateWorkSchedule,
  deleteWorkSchedule,
  publishWorkSchedule,
  addShift,
  removeShift
};
