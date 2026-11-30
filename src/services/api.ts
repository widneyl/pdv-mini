import axios from "axios";
import { getToken } from "@/services/auth";
import { getActiveEmployeeId } from "@/services/employeeSession";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/',
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const employeeId = getActiveEmployeeId();
  if (employeeId) {
    config.headers["X-Employee-Id"] = employeeId;
  }

  return config;
});
