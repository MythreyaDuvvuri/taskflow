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
  return error?.response?.data?.error?.message || error?.message || fallback;
}

export default api;
