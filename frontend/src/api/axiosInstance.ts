import axios from "axios";

const instance = axios.create({
  baseURL: "/api", // Прокси автоматически перенаправит на http://localhost:5000
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Важно! Отправляем cookies с каждым запросом
});

// Interceptor для логирования запросов
instance.interceptors.request.use(
  (config) => {
    console.log(`🌐 [HTTP Request] ${config.method?.toUpperCase()} ${config.url}`, {
      params: config.params,
      data: config.data,
    });
    return config;
  },
  (error) => {
    console.error("❌ [HTTP Request Error]", error);
    return Promise.reject(error);
  }
);

// Interceptor для обработки ответов
instance.interceptors.response.use(
  (response) => {
    console.log(`✅ [HTTP Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      data: response.data,
    });
    return response;
  },
  async (error) => {
    console.error(`❌ [HTTP Response Error] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      data: error.response?.data,
    });

    const originalRequest = error.config;

    // Если получили 401 и это не повторный запрос
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Пытаемся обновить токен
        await instance.post("/auth/refresh");

        // Повторяем оригинальный запрос
        return instance(originalRequest);
      } catch (refreshError) {
        // Если обновление токена не удалось - редирект на главную
        window.location.href = "/";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
