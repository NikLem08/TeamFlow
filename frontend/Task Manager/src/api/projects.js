import { apiRequest } from "./client";

export function getProjects(token) {
  return apiRequest("/api/projects", { token });
}

export function createProject(token, project) {
  return apiRequest("/api/projects", {
    token,
    method: "POST",
    body: project,
  });
}
