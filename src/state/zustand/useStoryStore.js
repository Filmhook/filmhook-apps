import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const zustandAsyncStorage = {
  getItem: async key => {
    const value = await AsyncStorage.getItem(key);
    return value;
  },
  setItem: async (key, value) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  removeItem: async key => {
    await AsyncStorage.removeItem(key);
  },
};

export const useStoryStore = create(
  persist(
    (set, get) => ({
      userStory: [],

      setUserStory: async (story, append = false) => {
        try {
          const seenStories = JSON.parse(await AsyncStorage.getItem('seenStories')) || [];

          if (!append) {
            const withSeenFlag = story.map(s => ({
              ...s,
              isSeen: seenStories.includes(s.id),
            }));
            set(() => ({
              userStory: withSeenFlag,
            }));
          } else {
            set(state => {
              const existingIndex = state.userStory.findIndex(s => s.id === story.id);
              if (existingIndex === -1) {
                return {
                  userStory: [
                    { ...story, isSeen: seenStories.includes(story.id) },
                    ...state.userStory,
                  ],
                };
              } else {
                const updatedUserStory = [...state.userStory];
                updatedUserStory[existingIndex] = {
                  ...updatedUserStory[existingIndex],
                  ...story,
                  isSeen: seenStories.includes(story.id),
                };
                return { userStory: updatedUserStory };
              }
            });
          }
        } catch (error) {
          console.log('Failed to restore seen flags:', error);
        }
      },

      markStoryAsSeen: async userId => {
        const { userStory } = get();

        const updated = userStory.map(story =>
          story.id === userId ? { ...story, isSeen: true } : story,
        );

        set({ userStory: updated });

        try {
          const stored = JSON.parse(await AsyncStorage.getItem('seenStories')) || [];
          if (!stored.includes(userId)) {
            stored.push(userId);
            await AsyncStorage.setItem('seenStories', JSON.stringify(stored));
          }
        } catch (error) {
          console.log('Failed to persist seen stories', error);
        }
      },

      updateUploadProgress: (userId, progress) =>
        set(state => ({
          userStory: state.userStory.map(story =>
            story.id === userId ? { ...story, uploadProgress: progress } : story,
          ),
        })),
    }),
    {
      name: 'story-storage',
      storage: zustandAsyncStorage,
    },
  ),
);
