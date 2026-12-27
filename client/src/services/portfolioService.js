import { api } from './api';

// ---- Public Read-Only API ----
export const publicPortfolioService = {
  async getPortfolio() {
    const { data } = await api.get('/portfolio');
    return data.data;
  },
  async getProfile() {
    const { data } = await api.get('/profile');
    return data.data;
  },
  async getSkills() {
    const { data } = await api.get('/skills');
    return data.data;
  },
  async getProjects() {
    const { data } = await api.get('/projects');
    return data.data;
  },
  async getProjectBySlug(slug) {
    const { data } = await api.get(`/projects/${encodeURIComponent(slug)}`);
    return data.data;
  },
  async getCertifications() {
    const { data } = await api.get('/certifications');
    return data.data;
  },
  async getExperience() {
    const { data } = await api.get('/experience');
    return data.data;
  },
  async getEducation() {
    const { data } = await api.get('/education');
    return data.data;
  },
  async getResume() {
    const { data } = await api.get('/resume');
    return data.data;
  },
};

// ---- Protected Admin API ----
export const adminPortfolioService = {
  async getOverview() {
    const { data } = await api.get('/admin/overview');
    return data.data;
  },

  async getPreviewPortfolio() {
    const { data } = await api.get('/admin/preview');
    return data.data;
  },

  // Profile
  async getProfile() {
    const { data } = await api.get('/admin/profile');
    return data.data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/admin/profile', payload);
    return data.data;
  },

  // Skills
  async getSkills() {
    const { data } = await api.get('/admin/skills');
    return data.data;
  },
  async createSkill(payload) {
    const { data } = await api.post('/admin/skills', payload);
    return data.data;
  },
  async updateSkill(id, payload) {
    const { data } = await api.put(`/admin/skills/${id}`, payload);
    return data.data;
  },
  async deleteSkill(id) {
    const { data } = await api.delete(`/admin/skills/${id}`);
    return data;
  },

  // Projects
  async getProjects() {
    const { data } = await api.get('/admin/projects');
    return data.data;
  },
  async getProjectById(id) {
    const { data } = await api.get(`/admin/projects/${id}`);
    return data.data;
  },
  async createProject(payload) {
    const { data } = await api.post('/admin/projects', payload);
    return data.data;
  },
  async updateProject(id, payload) {
    const { data } = await api.put(`/admin/projects/${id}`, payload);
    return data.data;
  },
  async deleteProject(id) {
    const { data } = await api.delete(`/admin/projects/${id}`);
    return data;
  },

  // Certifications
  async getCertifications() {
    const { data } = await api.get('/admin/certifications');
    return data.data;
  },
  async createCertification(payload) {
    const { data } = await api.post('/admin/certifications', payload);
    return data.data;
  },
  async updateCertification(id, payload) {
    const { data } = await api.put(`/admin/certifications/${id}`, payload);
    return data.data;
  },
  async deleteCertification(id) {
    const { data } = await api.delete(`/admin/certifications/${id}`);
    return data;
  },

  // Experience
  async getExperience() {
    const { data } = await api.get('/admin/experience');
    return data.data;
  },
  async createExperience(payload) {
    const { data } = await api.post('/admin/experience', payload);
    return data.data;
  },
  async updateExperience(id, payload) {
    const { data } = await api.put(`/admin/experience/${id}`, payload);
    return data.data;
  },
  async deleteExperience(id) {
    const { data } = await api.delete(`/admin/experience/${id}`);
    return data;
  },

  // Education
  async getEducation() {
    const { data } = await api.get('/admin/education');
    return data.data;
  },
  async createEducation(payload) {
    const { data } = await api.post('/admin/education', payload);
    return data.data;
  },
  async updateEducation(id, payload) {
    const { data } = await api.put(`/admin/education/${id}`, payload);
    return data.data;
  },
  async deleteEducation(id) {
    const { data } = await api.delete(`/admin/education/${id}`);
    return data;
  },

  // Resume
  async getResumes() {
    const { data } = await api.get('/admin/resume');
    return data.data;
  },
  async createResume(payload) {
    const { data } = await api.post('/admin/resume', payload);
    return data.data;
  },
  async updateResume(id, payload) {
    const { data } = await api.put(`/admin/resume/${id}`, payload);
    return data.data;
  },
  async deleteResume(id) {
    const { data } = await api.delete(`/admin/resume/${id}`);
    return data;
  },

  // Uploads (Cloudinary via backend)
  async uploadImage(file, folder = 'general') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    const { data } = await api.post('/admin/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  async uploadResumeFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/admin/upload/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  async deleteMedia(publicId, resourceType = 'image') {
    const { data } = await api.delete('/admin/upload', {
      data: { publicId, resourceType },
    });
    return data;
  },
};
