import { api } from "../api";

export async function login(arg1, arg2) {
  // Permite login({email, password}) o login(email, password)
  const payload = typeof arg1 === "object" ? arg1 : { email: arg1, password: arg2 };

  const { data } = await api.post("auth/login/", payload); // 👈 sin "/" inicial
  localStorage.setItem("access", data.access);
  localStorage.setItem("refresh", data.refresh);
  return data;
}

// 👈 Función de logout que llama al backend
export async function logout() {
  try {
    // Enviar logout_type='manual' para indicar que fue intencional
    await api.post("auth/logout/", { logout_type: 'manual' });
  } catch (error) {
    console.error('Error al registrar logout:', error);
  } finally {
    clearSession();
  }
}

export function clearSession() {
  localStorage.removeItem("access");
}

export function isAuthed() {
  return !!localStorage.getItem("access");
}

// Alias para que Protected.jsx pueda importar isAuthenticated sin romperse
export const isAuthenticated = isAuthed;
