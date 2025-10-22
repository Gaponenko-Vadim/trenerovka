import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";
import axiosInstance from "../../api/axiosInstance";
import type { AuthState, LoginCredentials, RegisterCredentials, AuthResponse } from "../../types/auth";

// Начальное состояние
const initialState: AuthState = {
  user: null,
  token: null, // Токен теперь в httpOnly cookie, не доступен для JS
  isAuthenticated: false, // Будет установлено после проверки профиля
  loading: false,
  error: null,
};

// Async thunk для логина
export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/login/email", credentials);
      // Токен автоматически сохраняется в httpOnly cookie на сервере
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data?.message || "Ошибка при входе"
        );
      }
      return rejectWithValue("Неизвестная ошибка");
    }
  }
);

// Async thunk для регистрации
export const registerUser = createAsyncThunk(
  "auth/register",
  async (credentials: RegisterCredentials, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/register/email", credentials);
      // Токен автоматически сохраняется в httpOnly cookie на сервере
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data?.message || "Ошибка при регистрации"
        );
      }
      return rejectWithValue("Неизвестная ошибка");
    }
  }
);

// Async thunk для получения профиля
export const getProfile = createAsyncThunk(
  "auth/profile",
  async (_, { rejectWithValue }) => {
    try {
      console.log("📡 [authSlice] Отправка запроса GET /auth/profile");
      const response = await axiosInstance.get("/auth/profile");
      console.log("✅ [authSlice] Профиль получен:", response.data.data);
      return response.data.data;
    } catch (error) {
      console.error("❌ [authSlice] Ошибка получения профиля:", error);
      if (isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data?.message || "Ошибка при загрузке профиля"
        );
      }
      return rejectWithValue("Неизвестная ошибка");
    }
  }
);

// Slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Действие для выхода
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      // Cookies очищаются на сервере при вызове /api/auth/logout
    },
    // Очистка ошибок
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Логин
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = null; // Токен в cookie, не доступен для JS
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Регистрация
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = null; // Токен в cookie, не доступен для JS
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Получение профиля
    builder
      .addCase(getProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(getProfile.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(getProfile.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
