const API_URL = import.meta.env.VITE_API_URL;

function normalizePath(path: string) {
  let p = path.trim();
  if (p.startsWith("/")) p = p.slice(1);
  if (p.startsWith("admin/")) p = p.slice("admin/".length);
  return p;
}

export async function adminFetch(path: string) {
  const token = localStorage.getItem("accessToken");
  const p = normalizePath(path);

  const res = await fetch(`${API_URL}/admin/${p}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return res.json();
}

export const adminLogin = async (email: string, password: string) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const json = await res.json();
  localStorage.setItem("accessToken", json.accessToken);
};
