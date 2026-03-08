const API_BASE = 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

// Auth
export const authAPI = {
  register: async (name, email, password) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST', headers: getHeaders(),
      body: JSON.stringify({ name, email, password })
    });
    return handleResponse(res);
  },
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST', headers: getHeaders(),
      body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
  },
  me: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
    return handleResponse(res);
  }
};

// Resume
export const resumeAPI = {
  upload: async (file) => {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('resume', file);
    const res = await fetch(`${API_BASE}/resume/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });
    return handleResponse(res);
  },
  getLatest: async () => {
    const res = await fetch(`${API_BASE}/resume/latest`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getById: async (id) => {
    const res = await fetch(`${API_BASE}/resume/${id}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getAll: async () => {
    const res = await fetch(`${API_BASE}/resume`, { headers: getHeaders() });
    return handleResponse(res);
  }
};

// Skill Gap
export const skillGapAPI = {
  analyze: async (resumeId) => {
    const res = await fetch(`${API_BASE}/skillgap/${resumeId}`, { headers: getHeaders() });
    return handleResponse(res);
  },
  getLatest: async () => {
    const res = await fetch(`${API_BASE}/skillgap/latest/me`, { headers: getHeaders() });
    return handleResponse(res);
  }
};

// Assessment
export const assessmentAPI = {
  generate: async (skill_area, count = 10) => {
    const res = await fetch(`${API_BASE}/assessment/generate`, {
      method: 'POST', headers: getHeaders(),
      body: JSON.stringify({ skill_area, count })
    });
    return handleResponse(res);
  },
  submit: async (assessment_id, answers) => {
    const res = await fetch(`${API_BASE}/assessment/submit`, {
      method: 'POST', headers: getHeaders(),
      body: JSON.stringify({ assessment_id, answers })
    });
    return handleResponse(res);
  },
  history: async () => {
    const res = await fetch(`${API_BASE}/assessment/history`, { headers: getHeaders() });
    return handleResponse(res);
  }
};

// Dashboard
export const dashboardAPI = {
  getData: async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const res = await fetch(`${API_BASE}/dashboard/${user.id || 'me'}`, { headers: getHeaders() });
    return handleResponse(res);
  }
};

// Roadmaps
export const roadmapAPI = {
  getAll: async () => {
    const res = await fetch(`${API_BASE}/roadmaps`);
    return handleResponse(res);
  },
  getById: async (id) => {
    const res = await fetch(`${API_BASE}/roadmaps/${id}`);
    return handleResponse(res);
  }
};
