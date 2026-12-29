import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Rehydrate state from localStorage on app load
const storedUser = localStorage.getItem('user');
const storedAccessToken = localStorage.getItem('accessToken');
const storedRefreshToken = localStorage.getItem('refreshToken');
const storedMenus = localStorage.getItem('menus');

export const fetchUserMenus = createAsyncThunk(
  'auth/fetchUserMenus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/users/me/menus');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menus');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { dispatch }) => {
    try {
      await api.post('/auth/logout', {});
    } catch (error) {
      // Ignore API errors during logout so client cleanup always succeeds
    } finally {
      dispatch(logout());
    }
  }
);

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  accessToken: storedAccessToken || null,
  refreshToken: storedRefreshToken || null,
  menus: storedMenus ? JSON.parse(storedMenus) : [],
  status: 'idle',
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { data, accessToken, refreshToken } = action.payload;
      state.user = data;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.menus = [];

      // Wipe any lingering keys from a previous login session
      const keysToClear = [
        'user', 'accessToken', 'refreshToken', 'roleName', 'roleId',
        'facilityTypeId', 'facilitytypeid', 'facilityType', 'facilityTypeCode',
        'facilityTypeName', 'facilityTypeID', 'hodId', 'hodid', 'districtId',
        'districtid', 'whid', 'warehouseId', 'warehouseid', 'facilityId', 'facilityid',
        'menus', 'userMenuData', 'monthlyIndentUserType', 'currentIssueId', 'currentIssueNo',
        'currentIssueHeaderSaved', 'currentIssueForm'
      ];
      keysToClear.forEach(k => {
        localStorage.removeItem(k);
        try { sessionStorage.removeItem(k); } catch (e) {}
      });

      // Persist new user to localStorage
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('roleName', data?.roleName || '');
      if (data?.roleId || data?.roleID) {
        localStorage.setItem('roleId', String(data.roleId || data.roleID));
      }

      const facTypeId = data?.facilityTypeId || data?.facilitytypeid || data?.facilityTypeID || data?.usrFacilitytypeID || '';
      if (facTypeId) {
        localStorage.setItem('facilityTypeId', String(facTypeId));
        localStorage.setItem('facilitytypeid', String(facTypeId));
      }
      if (data?.facilityType || data?.facilityTypeCode) {
        localStorage.setItem('facilityType', String(data.facilityType || data.facilityTypeCode));
      }

      const hodId = data?.hodId ?? data?.hodid ?? '';
      if (hodId !== '' && hodId !== null && hodId !== undefined) {
        localStorage.setItem('hodId', String(hodId));
        localStorage.setItem('hodid', String(hodId));
      }

      const districtId = data?.districtId ?? data?.districtid ?? '';
      if (districtId !== '' && districtId !== null && districtId !== undefined) {
        localStorage.setItem('districtId', String(districtId));
        localStorage.setItem('districtid', String(districtId));
      }
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.menus = [];
      const keysToClear = [
        'user', 'accessToken', 'refreshToken', 'roleName', 'roleId',
        'facilityTypeId', 'facilitytypeid', 'facilityType', 'facilityTypeCode',
        'facilityTypeName', 'facilityTypeID', 'hodId', 'hodid', 'districtId',
        'districtid', 'whid', 'warehouseId', 'warehouseid', 'facilityId', 'facilityid',
        'menus', 'userMenuData', 'monthlyIndentUserType', 'currentIssueId', 'currentIssueNo',
        'currentIssueHeaderSaved', 'currentIssueForm'
      ];
      keysToClear.forEach(k => {
        localStorage.removeItem(k);
        try { sessionStorage.removeItem(k); } catch (e) {}
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserMenus.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUserMenus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.menus = action.payload;
        localStorage.setItem('menus', JSON.stringify(action.payload));
      })
      .addCase(fetchUserMenus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;