import { api } from "../../../lib/api"

export const createAnalysis = async ({ resumeId, jobId }) => (await api.post("/api/analyses", { resumeId, jobId })).data
export const getAnalyses = async () => (await api.get("/api/analyses")).data.analyses
export const getAnalysis = async (id) => (await api.get(`/api/analyses/${id}`)).data
export const deleteAnalysis = async (id) => (await api.delete(`/api/analyses/${id}`)).data
export const generateAiPlan = async (id) => (await api.post(`/api/analyses/${id}/ai-plan`, null, { timeout: 90000 })).data
export const getDashboard = async () => (await api.get("/api/dashboard")).data
