import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { 
  Task, 
  Subtask, 
  TaskFilters, 
  TaskPriority, 
  TaskStatus,
  PendingOperation 
} from '@/types';

interface TaskState {
  // Data
  tasks: Task[];
  selectedTask: Task | null;
  filters: TaskFilters;
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'order';
  sortOrder: 'asc' | 'desc';
  
  // UI State
  isFormOpen: boolean;
  isDetailOpen: boolean;
  quickAddMode: boolean;
  editingTask: Task | null;
  
  // Pending Operations for optimistic updates
  pendingOperations: Record<string, PendingOperation>;
  
  // Actions - CRUD
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  
  // Bulk Actions
  batchUpdate: (ids: string[], updates: Partial<Task>) => void;
  batchDelete: (ids: string[]) => void;
  
  // Subtask Actions
  addSubtask: (taskId: string, subtask: Subtask) => void;
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Subtask>) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  toggleSubtaskComplete: (taskId: string, subtaskId: string) => void;
  
  // Selection
  selectTask: (task: Task | null) => void;
  
  // Filters & Sorting
  setFilters: (filters: Partial<TaskFilters>) => void;
  clearFilters: () => void;
  setSort: (sortBy: 'dueDate' | 'priority' | 'createdAt' | 'order', order: 'asc' | 'desc') => void;
  
  // UI Actions
  openForm: (task?: Task) => void;
  closeForm: () => void;
  openDetail: (task: Task) => void;
  closeDetail: () => void;
  toggleQuickAdd: () => void;
  
  // Drag & Drop
  reorderTasks: (startIndex: number, endIndex: number) => void;
  
  // Pending Operations
  addPendingOperation: (id: string, operation: PendingOperation) => void;
  clearPendingOperation: (id: string) => void;
  clearAllPendingOperations: () => void;
  
  // Computed Helpers
  getFilteredTasks: () => Task[];
  getTasksByDate: (date: Date) => Task[];
  getTasksByStatus: (status: TaskStatus) => Task[];
  getTodayTasks: () => Task[];
  getOverdueTasks: () => Task[];
}

const initialFilters: TaskFilters = {
  status: undefined,
  priority: undefined,
  categoryId: undefined,
  folderId: undefined,
  tags: undefined,
  dueDateFrom: undefined,
  dueDateTo: undefined,
  searchQuery: undefined,
  showCompleted: true,
  showArchived: false,
};

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      // Initial Data
      tasks: [],
      selectedTask: null,
      filters: initialFilters,
      sortBy: 'order',
      sortOrder: 'asc',
      
      // Initial UI State
      isFormOpen: false,
      isDetailOpen: false,
      quickAddMode: false,
      editingTask: null,
      
      // Pending Operations
      pendingOperations: {},
      
      // CRUD Actions
      setTasks: (tasks) => set({ tasks }),
      
      addTask: (task) => set((state) => ({
        tasks: [...state.tasks, task]
      })),
      
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id ? { ...task, ...updates, updatedAt: new Date() } : task
        ),
        selectedTask: state.selectedTask?.id === id 
          ? { ...state.selectedTask, ...updates, updatedAt: new Date() }
          : state.selectedTask,
      })),
      
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
        selectedTask: state.selectedTask?.id === id ? null : state.selectedTask,
      })),
      
      toggleComplete: (id) => set((state) => {
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return state;
        
        const newStatus: TaskStatus = task.status === 'completed' ? 'pending' : 'completed';
        const completedAt = newStatus === 'completed' ? new Date() : undefined;
        
        return {
          tasks: state.tasks.map((t) =>
            t.id === id 
              ? { ...t, status: newStatus, completedAt, updatedAt: new Date() }
              : t
          ),
        };
      }),
      
      // Bulk Actions
      batchUpdate: (ids, updates) => set((state) => ({
        tasks: state.tasks.map((task) =>
          ids.includes(task.id) 
            ? { ...task, ...updates, updatedAt: new Date() }
            : task
        ),
      })),
      
      batchDelete: (ids) => set((state) => ({
        tasks: state.tasks.filter((task) => !ids.includes(task.id)),
      })),
      
      // Subtask Actions
      addSubtask: (taskId, subtask) => set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? { 
                ...task, 
                subtasks: [...task.subtasks, subtask],
                updatedAt: new Date() 
              }
            : task
        ),
      })),
      
      updateSubtask: (taskId, subtaskId, updates) => set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.map((st) =>
                  st.id === subtaskId ? { ...st, ...updates } : st
                ),
                updatedAt: new Date(),
              }
            : task
        ),
      })),
      
      deleteSubtask: (taskId, subtaskId) => set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.filter((st) => st.id !== subtaskId),
                updatedAt: new Date(),
              }
            : task
        ),
      })),
      
      toggleSubtaskComplete: (taskId, subtaskId) => set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.map((st) =>
                  st.id === subtaskId
                    ? { ...st, isCompleted: !st.isCompleted }
                    : st
                ),
                updatedAt: new Date(),
              }
            : task
        ),
      })),
      
      // Selection
      selectTask: (task) => set({ selectedTask: task }),
      
      // Filters & Sorting
      setFilters: (filters) => set((state) => ({
        filters: { ...state.filters, ...filters }
      })),
      
      clearFilters: () => set({ filters: initialFilters }),
      
      setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder }),
      
      // UI Actions
      openForm: (task) => set({ 
        isFormOpen: true, 
        editingTask: task || null 
      }),
      
      closeForm: () => set({ 
        isFormOpen: false, 
        editingTask: null 
      }),
      
      openDetail: (task) => set({ 
        isDetailOpen: true, 
        selectedTask: task 
      }),
      
      closeDetail: () => set({ 
        isDetailOpen: false 
      }),
      
      toggleQuickAdd: () => set((state) => ({ 
        quickAddMode: !state.quickAddMode 
      })),
      
      // Drag & Drop
      reorderTasks: (startIndex, endIndex) => set((state) => {
        const tasks = [...state.tasks];
        const [removed] = tasks.splice(startIndex, 1);
        tasks.splice(endIndex, 0, removed);
        
        // Update order property
        const reorderedTasks = tasks.map((task, index) => ({
          ...task,
          order: index,
        }));
        
        return { tasks: reorderedTasks };
      }),
      
      // Pending Operations
      addPendingOperation: (id, operation) => set((state) => ({
        pendingOperations: { ...state.pendingOperations, [id]: operation }
      })),
      
      clearPendingOperation: (id) => set((state) => {
        const { [id]: _, ...rest } = state.pendingOperations;
        return { pendingOperations: rest };
      }),
      
      clearAllPendingOperations: () => set({ pendingOperations: {} }),
      
      // Computed Helpers
      getFilteredTasks: () => {
        const state = get();
        let filtered = [...state.tasks];
        
        // Apply filters
        if (state.filters.status && state.filters.status.length > 0) {
          filtered = filtered.filter((task) => 
            state.filters.status!.includes(task.status)
          );
        }
        
        if (state.filters.priority && state.filters.priority.length > 0) {
          filtered = filtered.filter((task) => 
            state.filters.priority!.includes(task.priority)
          );
        }
        
        if (state.filters.categoryId) {
          filtered = filtered.filter((task) => 
            task.categoryId === state.filters.categoryId
          );
        }
        
        if (state.filters.folderId) {
          filtered = filtered.filter((task) => 
            task.folderId === state.filters.folderId
          );
        }
        
        if (state.filters.tags && state.filters.tags.length > 0) {
          filtered = filtered.filter((task) => 
            task.tags.some((tag) => state.filters.tags!.includes(tag.id))
          );
        }
        
        if (state.filters.dueDateFrom) {
          filtered = filtered.filter((task) => 
            task.dueDate && new Date(task.dueDate) >= state.filters.dueDateFrom!
          );
        }
        
        if (state.filters.dueDateTo) {
          filtered = filtered.filter((task) => 
            task.dueDate && new Date(task.dueDate) <= state.filters.dueDateTo!
          );
        }
        
        if (state.filters.searchQuery) {
          const query = state.filters.searchQuery.toLowerCase();
          filtered = filtered.filter((task) => 
            task.title.toLowerCase().includes(query) ||
            task.description?.toLowerCase().includes(query)
          );
        }
        
        if (!state.filters.showCompleted) {
          filtered = filtered.filter((task) => task.status !== 'completed');
        }
        
        if (!state.filters.showArchived) {
          filtered = filtered.filter((task) => task.status !== 'archived');
        }
        
        // Apply sorting
        filtered.sort((a, b) => {
          let comparison = 0;
          
          switch (state.sortBy) {
            case 'dueDate':
              if (!a.dueDate && !b.dueDate) comparison = 0;
              else if (!a.dueDate) comparison = 1;
              else if (!b.dueDate) comparison = -1;
              else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
              break;
            case 'priority': {
              const priorityOrder: Record<TaskPriority, number> = {
                urgent: 4,
                high: 3,
                medium: 2,
                low: 1,
              };
              comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
              break;
            }
            case 'createdAt':
              comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
              break;
            case 'order':
              comparison = a.order - b.order;
              break;
          }
          
          return state.sortOrder === 'asc' ? comparison : -comparison;
        });
        
        return filtered;
      },
      
      getTasksByDate: (date) => {
        const state = get();
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);
        
        return state.tasks.filter((task) => {
          if (!task.dueDate) return false;
          const taskDate = new Date(task.dueDate);
          taskDate.setHours(0, 0, 0, 0);
          return taskDate.getTime() === targetDate.getTime();
        });
      },
      
      getTasksByStatus: (status) => {
        const state = get();
        return state.tasks.filter((task) => task.status === status);
      },
      
      getTodayTasks: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const state = get();
        return state.tasks.filter((task) => {
          if (!task.dueDate) return false;
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          return dueDate >= today && dueDate < tomorrow;
        });
      },
      
      getOverdueTasks: () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const state = get();
        return state.tasks.filter((task) => {
          if (!task.dueDate || task.status === 'completed') return false;
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          return dueDate < today;
        });
      },
    }),
    {
      name: 'daily-os-tasks',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        filters: state.filters,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
      }),
    }
  )
);
