// toDoStore.js
import { create } from 'zustand';

export const useToDoStore = set => ({
  tasks: [],
  addTask: task => set(state => ({ tasks: [task, ...state.tasks] })),
  setTasks: (tasks, append = false) =>
    set(state => ({
      tasks: append ? [...state.tasks, ...tasks] : tasks,
    })),
});
