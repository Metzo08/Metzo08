/**
 * Services API pour toutes les entités.
 */
import apiClient from './apiClient';

// API Clients
export const clientsAPI = {
    getAll: (params) => apiClient.get('/clients/', { params }),
    getOne: (id) => apiClient.get(`/clients/${id}/`),
    create: (data) => apiClient.post('/clients/', data),
    update: (id, data) => apiClient.put(`/clients/${id}/`, data),
    delete: (id) => apiClient.delete(`/clients/${id}/`)
};

// API Cases
export const casesAPI = {
    getAll: (params) => apiClient.get('/cases/', { params }),
    getOne: (id) => apiClient.get(`/cases/${id}/`),
    create: (data) => apiClient.post('/cases/', data),
    update: (id, data) => apiClient.put(`/cases/${id}/`, data),
    delete: (id) => apiClient.delete(`/cases/${id}/`)
};

// API Documents
export const documentsAPI = {
    getAll: (params) => apiClient.get('/documents/', { params }),
    getOne: (id) => apiClient.get(`/documents/${id}/`),
    upload: (formData) => apiClient.post('/documents/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    update: (id, data) => apiClient.put(`/documents/${id}/`, data),
    delete: (id) => apiClient.delete(`/documents/${id}/`),
    download: (id) => apiClient.get(`/documents/${id}/download/`, {
        responseType: 'blob'
    }),
    search: (query) => apiClient.get('/documents/search/', {
        params: { q: query }
    })
};

// API Users
export const usersAPI = {
    getAll: (params) => apiClient.get('/users/', { params }),
    getOne: (id) => apiClient.get(`/users/${id}/`),
    getMe: () => apiClient.get('/users/me/'),
    create: (data) => apiClient.post('/users/', data),
    update: (id, data) => apiClient.put(`/users/${id}/`, data),
    changePassword: (id, data) => apiClient.post(`/users/${id}/change_password/`, data),
    deactivate: (id) => apiClient.post(`/users/${id}/deactivate/`),
    activate: (id) => apiClient.post(`/users/${id}/activate/`)
};

// API Audit Logs
export const auditAPI = {
    getAll: (params) => apiClient.get('/audit/', { params })
};

// API Permissions
export const permissionsAPI = {
    getAll: (params) => apiClient.get('/permissions/', { params }),
    create: (data) => apiClient.post('/permissions/', data),
    delete: (id) => apiClient.delete(`/permissions/${id}/`)
};

// API Tags
export const tagsAPI = {
    getAll: (params) => apiClient.get('/tags/', { params }),
    getOne: (id) => apiClient.get(`/tags/${id}/`),
    create: (data) => apiClient.post('/tags/', data),
    update: (id, data) => apiClient.put(`/tags/${id}/`, data),
    delete: (id) => apiClient.delete(`/tags/${id}/`)
};

// API Deadlines
export const deadlinesAPI = {
    getAll: (params) => apiClient.get('/deadlines/', { params }),
    getOne: (id) => apiClient.get(`/deadlines/${id}/`),
    create: (data) => apiClient.post('/deadlines/', data),
    update: (id, data) => apiClient.put(`/deadlines/${id}/`, data),
    delete: (id) => apiClient.delete(`/deadlines/${id}/`),
    complete: (id) => apiClient.post(`/deadlines/${id}/complete/`),
    uncomplete: (id) => apiClient.post(`/deadlines/${id}/uncomplete/`)
};

// API Document Versions
export const versionsAPI = {
    getAll: (params) => apiClient.get('/versions/', { params }),
    getOne: (id) => apiClient.get(`/versions/${id}/`),
    create: (formData) => apiClient.post('/versions/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    delete: (id) => apiClient.delete(`/versions/${id}/`)
};
