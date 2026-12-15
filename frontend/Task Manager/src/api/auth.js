import { apiRequest } from "./client";

export function registerUser(form) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: form,
  });
}

export function loginUser(form) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: form,
  });
}
