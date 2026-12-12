import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface NotificationState {
  message: string;
  type: NotificationType;
}

interface UiState {
  isSidebarOpen: boolean;
  notification: NotificationState | null;
}

const initialState: UiState = {
  isSidebarOpen: true,
  notification: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
    showNotification: (state, action: PayloadAction<NotificationState>) => {
      state.notification = action.payload;
    },
    clearNotification: (state) => {
      state.notification = null;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  showNotification,
  clearNotification,
} = uiSlice.actions;

export default uiSlice.reducer;