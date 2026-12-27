import { api } from "../../../lib/api"

export const uploadResume = async (file) => {
    const formData = new FormData()
    formData.append("resume", file)
    const response = await api.post("/api/resumes", formData)
    return response.data
}

export const getResumes = async () => (await api.get("/api/resumes")).data.resumes
export const getResume = async (id) => (await api.get(`/api/resumes/${id}`)).data.resume
export const deleteResume = async (id) => (await api.delete(`/api/resumes/${id}`)).data
