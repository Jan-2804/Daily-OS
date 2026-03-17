import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Theme, ActiveModule, ModalState, Notification } from '@/types';

interface UIState {
  // Theme
  theme: Theme;
  
  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  
  // Navigation
  activeModule: ActiveModule;
  previousModule: ActiveModule | null;
  
  // Modals
  modals: Record<string, ModalState>;
  
  // Notifications
  notifications: Notification[];
  unreadCount: number;
  
  // Command Palette
  commandPaletteOpen: boolean;
  
  // Loading States
  isLoading: boolean;
  loadingMessage: string;
  
  // Quick Add
  quickAddOpen: boolean;
  quickAddType: 'task' | 'habit' | 'note' | 'event' | null;
  
  // Mobile
  isMobile: boolean;
  mobileMenuOpen: boolean;
  
  // Focus Mode
  focusMode: boolean;
  
  // Actions - Theme
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  
  // Actions - Sidebar
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  // Actions - Navigation
  setActiveModule: (module: ActiveModule) => void;
  goBack: () => void;
  
  // Actions - Modals
  openModal: (id: string, type?: string, data?: Record<string, unknown>) => void;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  isModalOpen: (id: string) => boolean;
  
  // Actions - Notifications
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  removeNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  
  // Actions - Command Palette
  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  
  // Actions - Loading
  setLoading: (loading: boolean, message?: string) => void;
  
  // Actions - Quick Add
  openQuickAdd: (type?: 'task' | 'habit' | 'note' | 'event') => void;
  closeQuickAdd: () => void;
  
  // Actions - Mobile
  setMobile: (isMobile: boolean) => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  
  // Actions - Focus Mode
  toggleFocusMode: () => void;
  setFocusMode: (enabled: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // Initial Theme
      theme: 'system',
      
      // Initial Sidebar
      sidebarOpen: true,
      sidebarCollapsed: false,
      
      // Initial Navigation
      activeModule: 'dashboard',
      previousModule: null,
      
      // Initial Modals
      modals: {},
      
      // Initial Notifications
      notifications: [],
      unreadCount: 0,
      
      // Initial Command Palette
      commandPaletteOpen: false,
      
      // Initial Loading
      isLoading: false,
      loadingMessage: '',
      
      // Initial Quick Add
      quickAddOpen: false,
      quickAddType: null,
      
      // Initial Mobile
      isMobile: false,
      mobileMenuOpen: false,
      
      // Initial Focus Mode
      focusMode: false,
      
      // Theme Actions
      setTheme: (theme) => set({ theme }),
      
      toggleTheme: () => set((state) => {
        const themes: Theme[] = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(state.theme);
        const nextIndex = (currentIndex + 1) % themes.length;
        return { theme: themes[nextIndex] };
      }),
      
      // Sidebar Actions
      toggleSidebar: () => set((state) => ({ 
        sidebarOpen: !state.sidebarOpen 
      })),
      
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      
      toggleSidebarCollapsed: () => set((state) => ({ 
        sidebarCollapsed: !state.sidebarCollapsed 
      })),
      
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      
      // Navigation Actions
      setActiveModule: (module) => set((state) => ({
        previousModule: state.activeModule,
        activeModule: module,
      })),
      
      goBack: () => set((state) => {
        if (state.previousModule) {
          return {
            activeModule: state.previousModule,
            previousModule: null,
          };
        }
        return state;
      }),
      
      // Modal Actions
      openModal: (id, type, data) => set((state) => ({
        modals: {
          ...state.modals,
          [id]: { isOpen: true, type, data }
        }
      })),
      
      closeModal: (id) => set((state) => {
        const { [id]: _, ...remaining } = state.modals;
        return { modals: remaining };
      }),
      
      closeAllModals: () => set({ modals: {} }),
      
      isModalOpen: (id) => {
        const state = get();
        return state.modals[id]?.isOpen ?? false;
      },
      
      // Notification Actions
      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}`,
          createdAt: new Date(),
          read: false,
        };
        
        set((state) => {
          const updatedNotifications = [newNotification, ...state.notifications].slice(0, 50);
          
          return {
            notifications: updatedNotifications,
            unreadCount: state.unreadCount + 1,
          };
        });
        
        // Auto-remove after duration if specified
        if (notification.duration !== 0) {
          setTimeout(() => {
            get().removeNotification(newNotification.id);
          }, notification.duration || 5000);
        }
      },
      
      removeNotification: (id) => set((state) => {
        const notification = state.notifications.find((n) => n.id === id);
        
        return {
          notifications: state.notifications.filter((n) => n.id !== id),
          unreadCount: notification && !notification.read 
            ? Math.max(0, state.unreadCount - 1) 
            : state.unreadCount,
        };
      }),
      
      markAsRead: (id) => set((state) => {
        const notification = state.notifications.find((n) => n.id === id);
        
        if (notification && !notification.read) {
          return {
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1),
          };
        }
        
        return state;
      }),
      
      markAllAsRead: () => set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      })),
      
      clearNotifications: () => set({ 
        notifications: [], 
        unreadCount: 0 
      }),
      
      // Command Palette Actions
      toggleCommandPalette: () => set((state) => ({ 
        commandPaletteOpen: !state.commandPaletteOpen 
      })),
      
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      
      // Loading Actions
      setLoading: (loading, message = '') => set({ 
        isLoading: loading, 
        loadingMessage: message 
      }),
      
      // Quick Add Actions
      openQuickAdd: (type = 'task') => set({ 
        quickAddOpen: true, 
        quickAddType: type 
      }),
      
      closeQuickAdd: () => set({ 
        quickAddOpen: false, 
        quickAddType: null 
      }),
      
      // Mobile Actions
      setMobile: (isMobile) => set({ isMobile }),
      
      toggleMobileMenu: () => set((state) => ({ 
        mobileMenuOpen: !state.mobileMenuOpen 
      })),
      
      closeMobileMenu: () => set({ mobileMenuOpen: false }),
      
      // Focus Mode Actions
      toggleFocusMode: () => set((state) => ({ 
        focusMode: !state.focusMode 
      })),
      
      setFocusMode: (enabled) => set({ focusMode: enabled }),
    }),
    {
      name: 'daily-os-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        sidebarCollapsed: state.sidebarCollapsed,
        activeModule: state.activeModule,
        focusMode: state.focusMode,
      }),
    }
  )
);
