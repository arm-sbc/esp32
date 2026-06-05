import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://82.205.128.70:3001';

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        console.log('API Request:', config.method?.toUpperCase(), config.url);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Compile Arduino code
  async compileCode(code, projectName = 'esp32_sketch') {
    try {
      const response = await this.api.post('/api/compile', {
        code,
        projectName,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Compilation failed');
    }
  }

  // Save project
  async saveProject(projectData) {
    try {
      const response = await this.api.post('/api/projects', projectData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to save project');
    }
  }

  // Get all projects
  async getProjects() {
    try {
      const response = await this.api.get('/api/projects');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch projects');
    }
  }

  // Get specific project
  async getProject(projectId) {
    try {
      const response = await this.api.get(`/api/projects/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch project');
    }
  }

  // Update project
  async updateProject(projectId, projectData) {
    try {
      const response = await this.api.put(`/api/projects/${projectId}`, projectData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update project');
    }
  }

  // Delete project
  async deleteProject(projectId) {
    try {
      const response = await this.api.delete(`/api/projects/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete project');
    }
  }

  // Flash firmware (placeholder for Web Serial)
  async flashFirmware(firmwareData) {
    try {
      const response = await this.api.post('/api/flash', firmwareData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Flash failed');
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await this.api.get('/api/health');
      return response.data;
    } catch (error) {
      throw new Error('Health check failed');
    }
  }
}

export default new ApiService();
