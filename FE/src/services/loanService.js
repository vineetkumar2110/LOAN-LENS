import api from './api.js'

export const calculateEmi = (loan) => api.post('/calc/emi', { loan }).then((res) => res.data)
export const compareLoans = (loanA, loanB) => api.post('/calc/compare', { loanA, loanB }).then((res) => res.data)
export const simulatePrepayment = (loan, extraMonthly) =>
  api.post('/calc/prepayment', { loan, extraMonthly }).then((res) => res.data)

export const listScenarios = () => api.get('/scenarios').then((res) => res.data.scenarios)
export const createScenario = (payload) => api.post('/scenarios', payload).then((res) => res.data.scenario)
export const renameScenario = (id, name) => api.patch(`/scenarios/${id}`, { name }).then((res) => res.data.scenario)
export const deleteScenario = (id) => api.delete(`/scenarios/${id}`).then((res) => res.data)
