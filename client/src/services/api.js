const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
const SESSION_STORAGE_KEY = 'ciphersqlstudio-session-id';

const request = async (path, options = {}) => {
  const sessionId = window.localStorage.getItem(SESSION_STORAGE_KEY);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(sessionId ? { 'x-session-id': sessionId } : {}),
      ...options.headers
    },
    ...options
  });

  const responseSessionId = response.headers.get('x-session-id');

  if (responseSessionId) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, responseSessionId);
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Request failed.');
  }

  return data;
};

export const fetchAssignments = () => request('/assignments');

export const fetchAssignmentById = (assignmentId) => request(`/assignments/${assignmentId}`);

export const executeQuery = (assignmentId, sql) =>
  request(`/assignments/${assignmentId}/execute`, {
    method: 'POST',
    body: JSON.stringify({ sql })
  });

export const requestHint = (assignmentId, sql) =>
  request(`/assignments/${assignmentId}/hint`, {
    method: 'POST',
    body: JSON.stringify({ sql })
  });
