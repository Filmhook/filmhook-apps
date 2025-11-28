import { create } from 'zustand';

export const usePostStore = create(set => ({
  userPost: [],
  setSaveUserPost: post => {
    set(state => {
      return { userPost: [post, ...state.userPost] };
    });
  },
  setUserPost: (posts, append = false) => {
    if (!append) {
      set(() => ({
        userPost: posts,
      }));
    } else {
      set(state => {
        return { userPost: [...state.userPost, ...posts] };
      });
    }
  },
}));
