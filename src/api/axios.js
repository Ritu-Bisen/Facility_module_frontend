import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach access token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Handle 401 Unauthorized — try refreshing access token before expiring session
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      const url = originalRequest.url || '';
      // Do not trigger session expired on auth endpoints (login/logout/refresh)
      if (url.includes('/auth/login') || url.includes('/auth/logout') || url.includes('/auth/refresh')) {
        return Promise.reject(error);
      }

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        window.dispatchEvent(new Event('session-expired'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, {
          refreshToken
        });

        if (res.data?.success && res.data?.accessToken) {
          const newAccessToken = res.data.accessToken;
          const newRefreshToken = res.data.refreshToken || refreshToken;
          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          processQueue(null, newAccessToken);
          return api(originalRequest);
        } else {
          processQueue(error, null);
          window.dispatchEvent(new Event('session-expired'));
          return Promise.reject(error);
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        window.dispatchEvent(new Event('session-expired'));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

const STATIC_CACHE_TTL_MS = 5 * 60 * 1000;
const STATIC_CACHEABLE_PATHS = new Set([
  '/ward-issue/acc-years',
  '/monthly-indent/programs',
  '/monthly-indent/item-categories',
  '/monthly-indent/item-types',
  '/monthly-indent/all-drugs',
  '/items/drugs',
  '/items/types',
  '/dao-annual-indent/fin-years',
  '/dao-annual-indent/categories',
  '/shc-inter-facility-transfers/fin-years',
  '/facility-access/my-menus',
]);

const staticGetCache = new Map();
const staticInflightGets = new Map();
let cachedTokenSnapshot = null;

function clearStaticGetCache() {
  staticGetCache.clear();
  staticInflightGets.clear();
}

if (typeof window !== 'undefined') {
  window.addEventListener('session-expired', clearStaticGetCache);
}

const origGet = api.get.bind(api);
api.get = function cachedGet(url, config) {
  const token = localStorage.getItem('accessToken') || null;
  if (token !== cachedTokenSnapshot) {
    cachedTokenSnapshot = token;
    clearStaticGetCache();
  }

  const normalizedPath = typeof url === 'string' ? url.split('?')[0] : '';
  const hasParams = Boolean(config?.params && Object.keys(config.params).length > 0);
  if (!hasParams && STATIC_CACHEABLE_PATHS.has(normalizedPath)) {
    const now = Date.now();
    const hit = staticGetCache.get(url);
    if (hit && hit.expiresAt > now) {
      const clonedData = Array.isArray(hit.res.data) ? [...hit.res.data] : hit.res.data;
      return Promise.resolve({ ...hit.res, data: clonedData });
    }
    if (staticInflightGets.has(url)) {
      return staticInflightGets.get(url).then((res) => ({
        ...res,
        data: Array.isArray(res.data) ? [...res.data] : res.data,
      }));
    }
    const reqPromise = origGet(url, config)
      .then((res) => {
        staticGetCache.set(url, { res, expiresAt: Date.now() + STATIC_CACHE_TTL_MS });
        return res;
      })
      .finally(() => {
        staticInflightGets.delete(url);
      });
    staticInflightGets.set(url, reqPromise);
    return reqPromise.then((res) => ({
      ...res,
      data: Array.isArray(res.data) ? [...res.data] : res.data,
    }));
  }

  return origGet(url, config);
};

export { clearStaticGetCache };
export default api;