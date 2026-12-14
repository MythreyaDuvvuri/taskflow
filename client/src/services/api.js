import axios from 'axios';
import apiBaseUrl from '../config/api.js';

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export function apiErrorMessage(error, fallback = 'The request could not be completed.') {
  const status = error?.response?.status;
  const serverMessage = error?.response?.data?.error?.message;

  if (status === 400) {
    return `${serverMessage || 'Some of the submitted data is invalid.'} Check the highlighted values and try again.`;
  }

  if (status === 404) {
    return `${serverMessage || 'The requested task could not be found.'} Refresh the page and try again.`;
  }

  if (status >= 500) {
    return 'TaskFlow could not complete that request because the server returned an error. Try again in a moment.';
  }

  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
    return 'The request timed out. Check your connection and try again.';
  }

  if (!error?.response && error?.request) {
    return 'TaskFlow could not reach the server. Check that the API is running and try again.';
  }

  return serverMessage || error?.message || fallback;
}

export default api;
