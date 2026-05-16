import Axios from "./caller.services";

let getAllPayslips = (params) => {
  return Axios.get("/payroll", { params: params || {} });
};

let getPayslip = (uuid) => {
  return Axios.get("/payroll/" + uuid);
};

let generatePayroll = (period) => {
  return Axios.get("/payroll/generate", { params: { period } });
};

let updatePayslipStatus = (uuid, data) => {
  return Axios.patch(`/payroll/${uuid}/status`, data);
};

let deletePayslip = (uuid) => {
  return Axios.delete("/payroll/" + uuid);
};

export const payrollService = {
  getAllPayslips,
  getPayslip,
  generatePayroll,
  updatePayslipStatus,
  deletePayslip,
};
