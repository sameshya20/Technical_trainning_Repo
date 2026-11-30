const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
  } catch {
    const error = new Error(
      'Unable to reach the backend server (http://localhost:5000). Please make sure it is running.'
    );
    error.isNetworkError = true;
    throw error;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function fetchTasks({
  search = '',
  filter = 'all',
  priority = 'all',
  sort = 'newest',
  signal,
} = {}) {
  const params = new URLSearchParams({
    search,
    filter,
    priority,
    sort,
  });
  return request(`/tasks?${params.toString()}`, { signal });
}

export function createTask({ title, priority = 'medium', dueDate = null }) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify({ title, priority, dueDate }),
  });
}

export function updateTask(id, updates) {
  return request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: 'DELETE',
  });
}

export function clearAllTasks() {
  return request('/tasks', {
    method: 'DELETE',
  });
}
