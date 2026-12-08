import axios from "axios";

const defaultHost = `${window.location.protocol}//${window.location.hostname}:8080`;
const envBase = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: envBase || `${defaultHost}/api`,
});

export default api;
