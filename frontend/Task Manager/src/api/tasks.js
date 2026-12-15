import { apiRequest } from "./client";

export function getTasks(token, projectId) {
  return apiRequest(`/api/projects/${projectId}/tasks`, { token });
}

export function createTask(token, projectId, task) {
  return apiRequest(`/api/projects/${projectId}/tasks`, {
    token,
    method: "POST",
    body: task,
  });
}

export function updateTask(token, taskId, changes) {
  return apiRequest(`/api/tasks/${taskId}`, {
    token,
    method: "PATCH",
    body: changes,
  });
}

export function deleteTask(token, taskId) {
  return apiRequest(`/api/tasks/${taskId}`, {
    token,
    method: "DELETE",
  });
}
