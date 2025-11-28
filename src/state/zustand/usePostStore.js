import { create } from 'zustand';

export const usePostStore = create(set => ({
  userPost: [],
  isUploading: false,

  setSaveUserPost: post => {
    set(state => {
      return { userPost: [post, ...state.userPost] };
    });
  },
  setUserPost: (posts, append = false) => {
    if (!append) {
      // Filter out null/undefined and deduplicate by id
      const validPosts = posts?.filter(post => post && (post.id || post.postId)) || [];
      set(() => ({
        userPost: validPosts,
      }));
    } else {
      set(state => {
        const validNewPosts = posts?.filter(post => post && (post.id || post.postId)) || [];

        // Deduplicate: filter out posts that already exist in state
        const existingIds = new Set(state.userPost.map(p => p.id || p.postId));
        const uniqueNewPosts = validNewPosts.filter(
          post => !existingIds.has(post.id || post.postId),
        );

        return { userPost: [...state.userPost, ...uniqueNewPosts] };
      });
    }
  },
  setIsUploading: status => set({ isUploading: status }),
}));
