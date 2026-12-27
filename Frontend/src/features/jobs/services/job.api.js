import { api } from "../../../lib/api"

export const createJob = async ({ title, company, text }) => (await api.post("/api/jobs", { title, company, text })).data
export const getJobs = async () => (await api.get("/api/jobs")).data.jobs
export const getJob = async (id) => (await api.get(`/api/jobs/${id}`)).data.job
export const deleteJob = async (id) => (await api.delete(`/api/jobs/${id}`)).data
