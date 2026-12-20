import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { registerUser, loginUser, logoutUser, getMe, updateProfileApi, googleLoginApi } from "../../services/api";

// Async thunks - each calls the backend and returns data for the reducer to store
export const register = createAsyncThunk("auth/register", async (formData, { rejectWithValue }) => {
  try {
    const res = await registerUser(formData);
    return res.data; // { needsVerification, email, message }: the user is NOT logged in yet
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Registration failed");
  }
});

export const login = createAsyncThunk("auth/login", async (formData, { rejectWithValue }) => {
  try {
    const res = await loginUser(formData);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Login failed");
  }
});

export const googleLogin = createAsyncThunk("auth/googleLogin", async (credential, { rejectWithValue }) => {
  try {
    const res = await googleLoginApi(credential);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Google sign-in failed");
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logoutUser();
    return true;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Logout failed");
  }
});

// Checks if user is already logged in (valid cookie) - call this once on app load
export const fetchProfile = createAsyncThunk("auth/fetchProfile", async (_, { rejectWithValue }) => {
  try {
    const res = await getMe();
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Not logged in");
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (formData, { rejectWithValue }) => {
  try {
    const res = await updateProfileApi(formData);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Could not update profile");
  }
});

const initialState = {
  user: null,
  isAuthenticated: false,
  authChecked: false, // true once the first "am I logged in?" check has finished
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    // the cookie expired or was revoked while the user was on the site
    sessionExpired: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register (the user is not logged in until they click the link in the verification email)
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update profile
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      // Google login
      .addCase(googleLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      // Fetch profile (on app load, and after the email verification link)
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.authChecked = true;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.loading = false;
        state.authChecked = true;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearAuthError, sessionExpired } = authSlice.actions;
export default authSlice.reducer;