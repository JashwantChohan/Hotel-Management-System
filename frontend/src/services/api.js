import axios from 'axios';
 
// Centralized API service layer
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});
 
// ✅ ISSUE 6 FIX — Automatically attach JWT token to every request
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});
 
export default API;
 
