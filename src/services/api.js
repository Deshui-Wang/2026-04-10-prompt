import http from './http';

// ============ Auth API ============
export const authApi = {
  register: (data) =>
    http.post('/auth/register', data),
  login: (data) =>
    http.post('/auth/login', data)
};

// ============ Knowledge API ============
export const knowledgeApi = {
  getArticles: (params) =>
    http.get('/knowledge/articles', { params }),
  getArticleById: (id) =>
    http.get(`/knowledge/articles/${id}`),
  getGlossary: () =>
    http.get('/knowledge/glossary')
};

// ============ Generate API ============
export const generateApi = {
  prompt: (data) =>
    http.post('/generate/prompt', data),
  chat: (data) =>
    http.post('/generate/chat', data),
  fewshot: (data) =>
    http.post('/generate/fewshot', data)
};

// ============ Template API ============
export const templateApi = {
  list: (params) =>
    http.get('/templates', { params }),
  getById: (id) =>
    http.get(`/templates/${id}`),
  create: (data) =>
    http.post('/templates', data),
  update: (id, data) =>
    http.put(`/templates/${id}`, data),
  delete: (id) =>
    http.delete(`/templates/${id}`)
};

// ============ Evaluation API ============
export const evaluationApi = {
  listEvalSets: () =>
    http.get('/eval-sets'),
  createEvalSet: (data) =>
    http.post('/eval-sets', data),
  runEvaluation: (data) =>
    http.post('/eval-reports/run', data),
  getReports: (params) =>
    http.get('/eval-reports', { params }),
  getReportDetail: (id) =>
    http.get(`/eval-reports/${id}`)
};

// ============ Optimizer API ============
export const optimizerApi = {
  generateVariants: (data) =>
    http.post('/optimizer/generate-variants', data)
};

// ============ File API ============
export const fileApi = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return http.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export default {
  auth,
  knowledge,
  generate,
  template,
  evaluation,
  optimizer,
  file: fileApi
};
