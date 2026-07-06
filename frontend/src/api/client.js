const BASE = import.meta.env.VITE_API_URL || "/api";

function getToken() {
  return localStorage.getItem("hm_token");
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(data?.error || "Ocurrió un error inesperado.");
    err.status = res.status;
    err.errors = data?.errors;
    throw err;
  }
  return data;
}

export const api = {
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password }, auth: false }),

  getProductos: () => request("/productos"),
  createProducto: (data) => request("/productos", { method: "POST", body: data }),
  updateProducto: (id, data) => request(`/productos/${id}`, { method: "PUT", body: data }),
  deleteProducto: (id) => request(`/productos/${id}`, { method: "DELETE" }),

  getCategorias: () => request("/categorias"),
  createCategoria: (data) => request("/categorias", { method: "POST", body: data }),
  updateCategoria: (id, data) => request(`/categorias/${id}`, { method: "PUT", body: data }),
  deleteCategoria: (id) => request(`/categorias/${id}`, { method: "DELETE" }),

  getClientes: () => request("/clientes"),
  createCliente: (data) => request("/clientes", { method: "POST", body: data }),
  updateCliente: (id, data) => request(`/clientes/${id}`, { method: "PUT", body: data }),
  deleteCliente: (id) => request(`/clientes/${id}`, { method: "DELETE" }),

  getVentas: () => request("/ventas"),
  createVenta: (data) => request("/ventas", { method: "POST", body: data }),

  getReporte: (desde, hasta) => request(`/reportes?desde=${desde}&hasta=${hasta}`),

  downloadCsv: async (desde, hasta) => {
    const token = getToken();
    const res = await fetch(`${BASE}/reportes/csv?desde=${desde}&hasta=${hasta}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("No se pudo generar el archivo CSV.");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte_${desde}_${hasta}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};

export { getToken };
