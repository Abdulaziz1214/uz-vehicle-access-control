import { create } from 'zustand';

const STORAGE_KEY = 'vehicle-access-admin-password';
const getStoredPassword = () => (typeof window === 'undefined' ? '' : sessionStorage.getItem(STORAGE_KEY) ?? '');

type AdminAuthState = {
  password: string;
  setPassword: (password: string) => void;
  clearPassword: () => void;
};

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  password: getStoredPassword(),
  setPassword: (password) => {
    sessionStorage.setItem(STORAGE_KEY, password);
    set({ password });
  },
  clearPassword: () => {
    sessionStorage.removeItem(STORAGE_KEY);
    set({ password: '' });
  }
}));
