import { API_URL, DEMO_PASSWORD, IS_DEV } from "./env";

// Product shape:
// { id, name, category, condition, price, quantity, colors: [hex],
//   options: [{ label, extraPrice }], images: [url], status: "live" | "draft",
//   createdAt, updatedAt }

const USE_API = API_URL !== "";
const TOKEN_KEY = "skylarks_admin_token";
const STORE_KEY = "skylarks_products";
const DEV_FALLBACK_PASSWORD = "skylark-demo"; // dev server only, never used in production builds

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));
const newId = () => "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- session ---------- */
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const isLoggedIn = () => !!getToken();
export const logout = () => sessionStorage.removeItem(TOKEN_KEY);

/* ---------- real backend helper ---------- */
async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = options.body instanceof FormData;
  if (options.body && !isForm) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? (isForm ? options.body : JSON.stringify(options.body)) : undefined,
  });
  if (res.status === 401 && path !== "/admin/login") {
    logout();
    throw new Error("Session expired. Please sign in again.");
  }
  if (!res.ok) {
    let msg = "Request failed (" + res.status + ")";
    try {
      const d = await res.json();
      msg = d.message || msg;
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
    }
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

/* ---------- dummy storage helpers ---------- */
function readLocal() {
  return JSON.parse(localStorage.getItem(STORE_KEY)) || [];
}
function writeLocal(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
  } catch (e) {
    if (
      e &&
      (e.name === "QuotaExceededError" ||
        e.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
        e.code === 22 ||
        e.code === 1014)
    ) {
      throw new Error("Storage is full. Remove some photos or items.", { cause: e });
    }
    throw e;
  }
}
function resizeImage(file, max = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image."));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- public functions (screens only ever call these) ---------- */
export async function adminLogin(password) {
  if (USE_API) {
    const data = await request("/admin/login", { method: "POST", body: { password } });
    sessionStorage.setItem(TOKEN_KEY, data.token);
    return true;
  }
  await delay();
  const expected = DEMO_PASSWORD || (IS_DEV ? DEV_FALLBACK_PASSWORD : "");
  if (!expected) throw new Error("Admin password is not set. Add it to your .env file and restart the dev server.");
  if (password !== expected) throw new Error("Incorrect password.");
  sessionStorage.setItem(TOKEN_KEY, "demo-token");
  return true;
}

export async function getProducts() {
  if (USE_API) return request("/products");
  await delay();
  return readLocal();
}

export async function getLiveProducts() {
  if (USE_API) return request("/products?status=live");
  await delay();
  return readLocal().filter((p) => p.status === "live");
}

export async function getProduct(id) {
  if (USE_API) return request(`/products/${id}`);
  await delay();
  return readLocal().find((p) => p.id === id) || null;
}

export async function saveProduct(product) {
  if (USE_API) {
    return product.id
      ? request(`/products/${product.id}`, { method: "PUT", body: product })
      : request("/products", { method: "POST", body: product });
  }
  await delay();
  const list = readLocal();
  const now = new Date().toISOString();
  const saved = { ...product, id: product.id || newId(), updatedAt: now, createdAt: product.createdAt || now };
  const i = list.findIndex((p) => p.id === saved.id);
  if (i >= 0) list[i] = saved;
  else list.push(saved);
  writeLocal(list);
  return saved;
}

export async function deleteProduct(id) {
  if (USE_API) return request(`/products/${id}`, { method: "DELETE" });
  await delay();
  writeLocal(readLocal().filter((p) => p.id !== id));
  return null;
}

export async function setProductStatus(id, status) {
  if (USE_API) return request(`/products/${id}/status`, { method: "PATCH", body: { status } });
  await delay();
  const list = readLocal();
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) throw new Error("Product not found.");
  list[i] = { ...list[i], status, updatedAt: new Date().toISOString() };
  writeLocal(list);
  return list[i];
}

export async function uploadImage(file) {
  if (USE_API) {
    const form = new FormData();
    form.append("file", file);
    const data = await request("/uploads", { method: "POST", body: form });
    return data.url;
  }
  return resizeImage(file);
}
