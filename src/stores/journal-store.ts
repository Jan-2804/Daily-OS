import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { 
  Journal, 
  Note, 
  GratitudeEntry, 
  Reflection, 
  JournalType, 
  Mood 
} from '@/types';

interface JournalState {
  // Data
  journals: Journal[];
  dailyJournals: Record<string, Journal>; // date string -> journal
  selectedJournal: Journal | null;
  
  // Notes
  notes: Note[];
  selectedNote: Note | null;
  
  // Ideas (special note type)
  ideas: Note[];
  
  // Gratitude
  gratitudeEntries: GratitudeEntry[];
  
  // Reflections
  reflections: Reflection[];
  
  // Daily Journal
  todayJournal: Journal | null;
  dailyQuestion: string | null;
  
  // UI State
  viewMode: 'daily' | 'list' | 'calendar';
  selectedDate: Date;
  isEditorOpen: boolean;
  editingEntry: Journal | Note | null;
  editorType: 'journal' | 'note' | null;
  
  // Actions - Journal CRUD
  setJournals: (journals: Journal[]) => void;
  addJournal: (journal: Journal) => void;
  updateJournal: (id: string, updates: Partial<Journal>) => void;
  deleteJournal: (id: string) => void;
  
  // Daily Journal Actions
  setTodayJournal: (journal: Journal) => void;
  updateTodayJournal: (updates: Partial<Journal>) => void;
  getJournalByDate: (date: Date) => Journal | undefined;
  
  // Structured Content
  addGratitude: (item: string) => void;
  removeGratitude: (index: number) => void;
  updateGratitude: (index: number, item: string) => void;
  
  addWin: (item: string) => void;
  removeWin: (index: number) => void;
  updateWin: (index: number, item: string) => void;
  
  addChallenge: (item: string) => void;
  removeChallenge: (index: number) => void;
  updateChallenge: (index: number, item: string) => void;
  
  addLearning: (item: string) => void;
  removeLearning: (index: number) => void;
  updateLearning: (index: number, item: string) => void;
  
  setMood: (mood: Mood) => void;
  setDailyAnswer: (answer: string) => void;
  setDailyQuestion: (question: string) => void;
  
  // Notes Actions
  setNotes: (notes: Note[]) => void;
  addNote: (note: Note) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (note: Note | null) => void;
  
  // Ideas Actions
  addIdea: (idea: Note) => void;
  updateIdea: (id: string, updates: Partial<Note>) => void;
  deleteIdea: (id: string) => void;
  
  // Gratitude Actions
  addGratitudeEntry: (entry: GratitudeEntry) => void;
  deleteGratitudeEntry: (id: string) => void;
  getTodayGratitude: () => GratitudeEntry[];
  
  // Reflection Actions
  addReflection: (reflection: Reflection) => void;
  updateReflection: (id: string, updates: Partial<Reflection>) => void;
  deleteReflection: (id: string) => void;
  
  // UI Actions
  setViewMode: (mode: 'daily' | 'list' | 'calendar') => void;
  setSelectedDate: (date: Date) => void;
  openEditor: (type: 'journal' | 'note', entry?: Journal | Note) => void;
  closeEditor: () => void;
  selectJournal: (journal: Journal | null) => void;
  
  // Helpers
  getJournalsByType: (type: JournalType) => Journal[];
  getJournalsByMonth: (year: number, month: number) => Journal[];
  getNotesByTag: (tag: string) => Note[];
  getFavoriteNotes: () => Note[];
  getPinnedNotes: () => Note[];
}

// Helper to get date string key
const getDateKey = (date: Date): string => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

// Sample daily questions
const dailyQuestions = [
  "What made you smile today?",
  "What are you grateful for right now?",
  "What did you learn today?",
  "How did you take care of yourself today?",
  "What would make tomorrow great?",
  "What challenge did you overcome recently?",
  "Who made a positive impact on your day?",
  "What are you looking forward to?",
  "What's something new you discovered?",
  "How are you feeling right now, and why?",
];

const getRandomQuestion = (): string => {
  return dailyQuestions[Math.floor(Math.random() * dailyQuestions.length)];
};

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      // Initial Data
      journals: [],
      dailyJournals: {},
      selectedJournal: null,
      
      notes: [],
      selectedNote: null,
      
      ideas: [],
      
      gratitudeEntries: [],
      
      reflections: [],
      
      todayJournal: null,
      dailyQuestion: getRandomQuestion(),
      
      // Initial UI State
      viewMode: 'daily',
      selectedDate: new Date(),
      isEditorOpen: false,
      editingEntry: null,
      editorType: null,
      
      // Journal CRUD Actions
      setJournals: (journals) => set({ journals }),
      
      addJournal: (journal) => set((state) => {
        const dateKey = getDateKey(journal.date);
        const updatedDailyJournals = { ...state.dailyJournals };
        
        if (journal.type === 'daily') {
          updatedDailyJournals[dateKey] = journal;
        }
        
        // Update today journal if this is today's entry
        const todayKey = getDateKey(new Date());
        const isToday = dateKey === todayKey;
        
        return {
          journals: [...state.journals, journal],
          dailyJournals: updatedDailyJournals,
          todayJournal: isToday ? journal : state.todayJournal,
        };
      }),
      
      updateJournal: (id, updates) => set((state) => {
        const updatedJournals = state.journals.map((journal) =>
          journal.id === id 
            ? { ...journal, ...updates, updatedAt: new Date() }
            : journal
        );
        
        // Update daily journals map
        const journal = updatedJournals.find((j) => j.id === id);
        const updatedDailyJournals = { ...state.dailyJournals };
        
        if (journal && journal.type === 'daily') {
          const dateKey = getDateKey(journal.date);
          updatedDailyJournals[dateKey] = journal;
        }
        
        // Update today journal if needed
        const todayKey = getDateKey(new Date());
        const isToday = journal && getDateKey(journal.date) === todayKey;
        
        return {
          journals: updatedJournals,
          dailyJournals: updatedDailyJournals,
          todayJournal: isToday ? journal : state.todayJournal,
          selectedJournal: state.selectedJournal?.id === id 
            ? { ...state.selectedJournal, ...updates, updatedAt: new Date() }
            : state.selectedJournal,
        };
      }),
      
      deleteJournal: (id) => set((state) => {
        const journal = state.journals.find((j) => j.id === id);
        const updatedDailyJournals = { ...state.dailyJournals };
        
        if (journal && journal.type === 'daily') {
          const dateKey = getDateKey(journal.date);
          delete updatedDailyJournals[dateKey];
        }
        
        return {
          journals: state.journals.filter((j) => j.id !== id),
          dailyJournals: updatedDailyJournals,
          selectedJournal: state.selectedJournal?.id === id ? null : state.selectedJournal,
        };
      }),
      
      // Daily Journal Actions
      setTodayJournal: (journal) => set({ todayJournal: journal }),
      
      updateTodayJournal: (updates) => set((state) => {
        if (!state.todayJournal) return state;
        
        const updated = { 
          ...state.todayJournal, 
          ...updates, 
          updatedAt: new Date() 
        };
        
        const dateKey = getDateKey(updated.date);
        
        return {
          todayJournal: updated,
          journals: state.journals.map((j) => 
            j.id === updated.id ? updated : j
          ),
          dailyJournals: {
            ...state.dailyJournals,
            [dateKey]: updated,
          },
        };
      }),
      
      getJournalByDate: (date) => {
        const state = get();
        const dateKey = getDateKey(date);
        return state.dailyJournals[dateKey];
      },
      
      // Structured Content - Gratitude
      addGratitude: (item) => set((state) => {
        if (!state.todayJournal) return state;
        
        const gratitude = [...(state.todayJournal.gratitude || []), item];
        return {
          todayJournal: {
            ...state.todayJournal,
            gratitude,
            updatedAt: new Date(),
          },
        };
      }),
      
      removeGratitude: (index) => set((state) => {
        if (!state.todayJournal?.gratitude) return state;
        
        const gratitude = [...state.todayJournal.gratitude];
        gratitude.splice(index, 1);
        
        return {
          todayJournal: {
            ...state.todayJournal,
            gratitude,
            updatedAt: new Date(),
          },
        };
      }),
      
      updateGratitude: (index, item) => set((state) => {
        if (!state.todayJournal?.gratitude) return state;
        
        const gratitude = [...state.todayJournal.gratitude];
        gratitude[index] = item;
        
        return {
          todayJournal: {
            ...state.todayJournal,
            gratitude,
            updatedAt: new Date(),
          },
        };
      }),
      
      // Structured Content - Wins
      addWin: (item) => set((state) => {
        if (!state.todayJournal) return state;
        
        const wins = [...(state.todayJournal.wins || []), item];
        return {
          todayJournal: {
            ...state.todayJournal,
            wins,
            updatedAt: new Date(),
          },
        };
      }),
      
      removeWin: (index) => set((state) => {
        if (!state.todayJournal?.wins) return state;
        
        const wins = [...state.todayJournal.wins];
        wins.splice(index, 1);
        
        return {
          todayJournal: {
            ...state.todayJournal,
            wins,
            updatedAt: new Date(),
          },
        };
      }),
      
      updateWin: (index, item) => set((state) => {
        if (!state.todayJournal?.wins) return state;
        
        const wins = [...state.todayJournal.wins];
        wins[index] = item;
        
        return {
          todayJournal: {
            ...state.todayJournal,
            wins,
            updatedAt: new Date(),
          },
        };
      }),
      
      // Structured Content - Challenges
      addChallenge: (item) => set((state) => {
        if (!state.todayJournal) return state;
        
        const challenges = [...(state.todayJournal.challenges || []), item];
        return {
          todayJournal: {
            ...state.todayJournal,
            challenges,
            updatedAt: new Date(),
          },
        };
      }),
      
      removeChallenge: (index) => set((state) => {
        if (!state.todayJournal?.challenges) return state;
        
        const challenges = [...state.todayJournal.challenges];
        challenges.splice(index, 1);
        
        return {
          todayJournal: {
            ...state.todayJournal,
            challenges,
            updatedAt: new Date(),
          },
        };
      }),
      
      updateChallenge: (index, item) => set((state) => {
        if (!state.todayJournal?.challenges) return state;
        
        const challenges = [...state.todayJournal.challenges];
        challenges[index] = item;
        
        return {
          todayJournal: {
            ...state.todayJournal,
            challenges,
            updatedAt: new Date(),
          },
        };
      }),
      
      // Structured Content - Learnings
      addLearning: (item) => set((state) => {
        if (!state.todayJournal) return state;
        
        const learnings = [...(state.todayJournal.learnings || []), item];
        return {
          todayJournal: {
            ...state.todayJournal,
            learnings,
            updatedAt: new Date(),
          },
        };
      }),
      
      removeLearning: (index) => set((state) => {
        if (!state.todayJournal?.learnings) return state;
        
        const learnings = [...state.todayJournal.learnings];
        learnings.splice(index, 1);
        
        return {
          todayJournal: {
            ...state.todayJournal,
            learnings,
            updatedAt: new Date(),
          },
        };
      }),
      
      updateLearning: (index, item) => set((state) => {
        if (!state.todayJournal?.learnings) return state;
        
        const learnings = [...state.todayJournal.learnings];
        learnings[index] = item;
        
        return {
          todayJournal: {
            ...state.todayJournal,
            learnings,
            updatedAt: new Date(),
          },
        };
      }),
      
      // Mood
      setMood: (mood) => set((state) => {
        if (!state.todayJournal) return state;
        
        return {
          todayJournal: {
            ...state.todayJournal,
            mood,
            updatedAt: new Date(),
          },
        };
      }),
      
      // Daily Question & Answer
      setDailyAnswer: (answer) => set((state) => {
        if (!state.todayJournal) return state;
        
        return {
          todayJournal: {
            ...state.todayJournal,
            dailyAnswer: answer,
            updatedAt: new Date(),
          },
        };
      }),
      
      setDailyQuestion: (question) => set({ dailyQuestion: question }),
      
      // Notes Actions
      setNotes: (notes) => set({ notes }),
      
      addNote: (note) => set((state) => ({
        notes: [...state.notes, note]
      })),
      
      updateNote: (id, updates) => set((state) => ({
        notes: state.notes.map((note) =>
          note.id === id 
            ? { ...note, ...updates, updatedAt: new Date() }
            : note
        ),
        selectedNote: state.selectedNote?.id === id 
          ? { ...state.selectedNote, ...updates, updatedAt: new Date() }
          : state.selectedNote,
      })),
      
      deleteNote: (id) => set((state) => ({
        notes: state.notes.filter((note) => note.id !== id),
        selectedNote: state.selectedNote?.id === id ? null : state.selectedNote,
      })),
      
      selectNote: (note) => set({ selectedNote: note }),
      
      // Ideas Actions
      addIdea: (idea) => set((state) => ({
        ideas: [...state.ideas, idea],
        notes: [...state.notes, idea],
      })),
      
      updateIdea: (id, updates) => set((state) => ({
        ideas: state.ideas.map((idea) =>
          idea.id === id 
            ? { ...idea, ...updates, updatedAt: new Date() }
            : idea
        ),
      })),
      
      deleteIdea: (id) => set((state) => ({
        ideas: state.ideas.filter((idea) => idea.id !== id),
        notes: state.notes.filter((note) => note.id !== id),
      })),
      
      // Gratitude Actions
      addGratitudeEntry: (entry) => set((state) => ({
        gratitudeEntries: [...state.gratitudeEntries, entry]
      })),
      
      deleteGratitudeEntry: (id) => set((state) => ({
        gratitudeEntries: state.gratitudeEntries.filter((e) => e.id !== id)
      })),
      
      getTodayGratitude: () => {
        const state = get();
        const today = getDateKey(new Date());
        return state.gratitudeEntries.filter(
          (e) => getDateKey(e.date) === today
        );
      },
      
      // Reflection Actions
      addReflection: (reflection) => set((state) => ({
        reflections: [...state.reflections, reflection]
      })),
      
      updateReflection: (id, updates) => set((state) => ({
        reflections: state.reflections.map((r) =>
          r.id === id ? { ...r, ...updates } : r
        ),
      })),
      
      deleteReflection: (id) => set((state) => ({
        reflections: state.reflections.filter((r) => r.id !== id)
      })),
      
      // UI Actions
      setViewMode: (mode) => set({ viewMode: mode }),
      
      setSelectedDate: (date) => set({ selectedDate: date }),
      
      openEditor: (type, entry) => set({
        isEditorOpen: true,
        editorType: type,
        editingEntry: entry || null,
      }),
      
      closeEditor: () => set({
        isEditorOpen: false,
        editorType: null,
        editingEntry: null,
      }),
      
      selectJournal: (journal) => set({ selectedJournal: journal }),
      
      // Helpers
      getJournalsByType: (type) => {
        const state = get();
        return state.journals.filter((j) => j.type === type);
      },
      
      getJournalsByMonth: (year, month) => {
        const state = get();
        return state.journals.filter((j) => {
          const date = new Date(j.date);
          return date.getFullYear() === year && date.getMonth() === month;
        });
      },
      
      getNotesByTag: (tag) => {
        const state = get();
        return state.notes.filter((note) => 
          note.tags?.includes(tag)
        );
      },
      
      getFavoriteNotes: () => {
        const state = get();
        return state.notes.filter((note) => note.isFavorite);
      },
      
      getPinnedNotes: () => {
        const state = get();
        return state.notes.filter((note) => note.isPinned);
      },
    }),
    {
      name: 'daily-os-journal',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        journals: state.journals,
        dailyJournals: state.dailyJournals,
        notes: state.notes,
        ideas: state.ideas,
        gratitudeEntries: state.gratitudeEntries,
        reflections: state.reflections,
        dailyQuestion: state.dailyQuestion,
        viewMode: state.viewMode,
      }),
    }
  )
);
