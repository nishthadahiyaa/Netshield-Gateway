const API_BASE = 'http://localhost:8000';

export const getAuthToken = () => localStorage.getItem('netshield_token');

export const authFetch = async (url, options = {}) => {
  const token = getAuthToken();
  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`
  };

  const response = await fetch(`${API_BASE}${url}`, { ...options, headers });
  
  if (response.status === 401) {
    localStorage.removeItem('netshield_token');
    window.location.reload(); // Force logout/redirect
  }
  
  return response;
};
