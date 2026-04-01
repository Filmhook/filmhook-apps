// services.js
import { Share } from 'react-native';
import RNFS from 'react-native-fs';

import AsyncStorage from '@react-native-async-storage/async-storage';
import privateAPI from '../api/privateAPI';
import { AuditionCategories, AuditionSubCategories } from '../utils/data';
import { getUserId } from '../utils/utils';

// ======================
// USER SERVICES
// ======================

export const UserServices = {
  getUsersById: async userId => {
    try {
      const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
        error.message ||
        'Failed to fetch user details'
      );
    }
  },
  fetchUserDetails: async userId => {
    try {
      const response = await privateAPI.get(`/user/getUserByUserId?userId=${userId}`);
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user details');
    }
  },
  getFollowersList: async userId => {
    try {
      const response = await privateAPI.get(`/friendRequest/getFriendRequest?userId=${userId}`);
      return response.data.data.followersList;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch followers list');
    }
  },
  // 🔒 Get Blocked Users
  getBlockedUsers: async blockedBy => {
    try {
      const response = await privateAPI.post('/block/getAllBlock', {
        blockedBy,
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 'Failed to fetch blocked users'
      );
    }
  },

  // 🔓 Unblock User
  unblockUser: async (blockedBy, blockedUser) => {
    try {
      const response = await privateAPI.post('/block/unBlock', {
        blockedBy,
        blockedUser,
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 'Failed to unblock user'
      );
    }
  },
};

// ======================
// POST SERVICES
// ======================
export const HomescreenServices = {
  getAllUsersPosts: async (pageNo, pageSize, userId, userCountry) => {
    try {
      const response = await privateAPI.get(
        `/user/post/getAllUsersPosts?pageNo=${pageNo}&pageSize=${pageSize}&userId=${userId}&userCountry=${userCountry}`,
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch posts');
    }
  },
  getPostsByUserId: async (userId, pageNo, pageSize) => {
    try {

      const response = await privateAPI.get(
        `/user/post/getPostsByUserId`,
        {
          params: {
            userId,
            pageNo,
            pageSize
          },
          skipUserHeader: true
        }
      );

      console.log("response.data-------", response.data);

      return response.data;

    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch posts');
    }
  },
  deletePosts: async (userId, mediaFilesIds) => {
    try {
      const response = await privateAPI.delete('/user/post/deletePostById', {
        data: {
          userId,
          mediaFilesIds,
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete posts');
    }
  },
  fetchUsers: async () => {
    try {
      const response = await privateAPI.get('user/getAllUsers');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  },
};

// ==================
// LIKE/REACT SERVICES
// ==================

export const ReactServices = {
  addLike: async (category, postId, likeId, userId, reactionType) => {
    try {
      const response = await privateAPI.post('/user/post/addLike', {
        category,
        userId,
        postId,
        likeId,
        reactionType,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to add like');
    }
  },
  addReaction: async (category, postId, userId, reaction) => {
    const response = await privateAPI.post('/user/post/addReaction', {
      category,
      postId,
      userId,
      reaction,
    });
    return response.data;
  },
  getPostReactions: async (postId, userId) => {
    const response = await privateAPI.get('/user/post/GetPostReaction', {
      params: { postId, userId },
    });
    return response.data;
  }
};

// ==================
// COMMENT SERVICES
// ==================

export const CommentServices = {
  getComments: async postId => {
    try {
      const response = await privateAPI.post('/user/post/getComment', { postId });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get comments');
    }
  },

  addComment: async (postId, userId, content, parentCommentId = null) => {
    try {
      const response = await privateAPI.post('/user/post/addComment', {
        category: 'Post',
        postId,
        userId,
        content,
        parentCommentId,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to add comment');
    }
  },

  updateComment: async (commentId, postId, userId, content) => {
    try {
      const response = await privateAPI.post('/user/post/updateComment', {
        category: 'Post',
        commentId,
        postId,
        userId,
        content,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update comment');
    }
  },

  deleteComment: async (postId, commentId) => {
    try {
      const response = await privateAPI.post('/user/post/deleteComment', {
        postId,
        commentId,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete comment');
    }
  },
};

// ==================
// SHARE SERVICES
// ==================
export const ShareServices = {
  addShare: async (userId, postId) => {
    try {
      const response = await privateAPI.post('/user/post/addShare', {
        userId,
        postId,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to share post');
    }
  },
};

// ==================
// PROFILE SERVICES
// ==================

export const ProfileServices = {
  getProfilePicture: async userId => {
    console.log(" login ", userId)
    try {
      const response = await privateAPI.post('/user/getProfilePic', { userId });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get profile picture');
    }
  },
};

// ==================
// POST MANAGEMENT
// ==================

export const PostManagementServices = {
  pinPost: async postId => {
    try {
      const response = await privateAPI.post('/pin/addPin', {
        flag: 1,
        pinMediaId: postId,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to pin post');
    }
  },

  getPinnedPosts: async () => {
    try {
      const response = await privateAPI.post('/pin/getAllMediaPin');
      return response.data.combinedDetailsList;
    } catch (error) {
      console.error('Failed to fetch pinned posts:', error);
      throw new Error(error.response?.data?.message || 'Failed to get pinned posts');
    }
  },

  reportPost: async (postId, reason, subject, description) => {
    try {
      const response = await privateAPI.post('/report/addPostReport', {
        postId,
        reason,
        subject,
        description
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  viewSharedPost: async postId => {
    try {
      const response = await privateAPI.get(`/user/post/view/${postId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching professions:', error);
      throw error;
    }
  },

};

// ==================
// POST STORIES
// ==================

export const StoryServices = {
  async getUserStories(userId) {
    try {
      const response = await privateAPI.get(`/user/stories/getAllUserStories?userId=${userId}`);
      return response?.data?.data || [];
    } catch (error) {
      console.error('Error fetching user stories:', error.message);
      throw error;
    }
  },
  deleteStory: async (storyId, userId) => {
    try {
      const res = await privateAPI.delete(
        `/user/stories/deleteStory?storyId=${storyId}&userId=${userId}`,
      );
      return res.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  // Update the StoryServices method with detailed logging
  async trackStoryView({ storyId, mediaFileId, viewerId }) {
    try {
      const params = {
        storyId: storyId,
        mediaFileId: mediaFileId, // Try this first (what backend expects)
        viewerId: viewerId,
      };

      const response = await privateAPI.post(
        `/user/stories/saveView`,
        null,
        { params }
      );
      return response;
    } catch (error) {
      console.error('📡 API Error Full:', {
        url: error.config?.url,
        params: error.config?.params,
        status: error.response?.status,
        data: error.response?.data
      });
      throw error;
    }
  },
  async likeStory({ storyId, mediaFileId, viewerId, liked }) {
    try {
      return await privateAPI.post(
        `/user/stories/saveView`,
        null,
        {
          params: {
            storyId: storyId,
            mediaFileId: mediaFileId,
            viewerId: viewerId,
            liked: liked // This is the key parameter for liking
          }
        }
      );
    } catch (error) {
      throw error;
    }
  },
};

// ==================
// CHAT
// ==================

export const ChatServices = {
  async getMessagesByUserId({ chatReceiverId, pageNo, pageSize }) {
    try {
      const res = await privateAPI.post('/chat/getMessageByUserId', {
        chatReceiverId,
        pageNo,
        pageSize,
      });
      // In ChatServices
      return res?.data?.data?.userChat || [];

    } catch (error) {
      console.error('ChatServices.getMessagesByUserId Error:', error.response?.data || error.message);
      throw error;
    }
  },

  async deleteMessageById({ chatIds, userId, deleteType }) {  // ✅ destructure
    console.log(chatIds, userId, deleteType, "response in service");
    try {
      await privateAPI.post('/chat/deleteByChatId', { chatIds, userId, deleteType });
      return true;
    } catch (error) {
      console.error('ChatServices.deleteMessageById Error:', error.response?.data || error.message);
      throw error;
    }
  },
  async saveMessage({ chatReceiverId, message, media, replyToMessageId, chatType, nonce }) {
    try {
      let resolvedMedia = media;

      // ✅ Convert content:// URI to a real file path before uploading
      if (media?.uri?.startsWith('content://')) {
        const fileName = media.name ?? `file_${Date.now()}`;
        const destPath = `${RNFS.CachesDirectoryPath}/${fileName}`;
        await RNFS.copyFile(media.uri, destPath);
        resolvedMedia = {
          ...media,
          uri: `file://${destPath}`,
        };
      }

      const formData = new FormData();
      formData.append('chatReceiverId', chatReceiverId);
      formData.append('message', message?.trim() ?? '');

      if (chatType !== 'VOICECHAT' && chatType !== 'LOCATION' && nonce?.nonce) {
        formData.append('nonce', nonce.nonce);
      }

      if (chatType) {
        formData.append('chatType', chatType);
      }

      if (resolvedMedia) {
        formData.append('files', {
          name: resolvedMedia.name,
          type: resolvedMedia.type ?? 'application/octet-stream',
          uri: resolvedMedia.uri.startsWith('file://')
            ? resolvedMedia.uri
            : `file://${resolvedMedia.uri}`,
        });
      }

      if (replyToMessageId) {
        formData.append('replyToMessageId', replyToMessageId);
      }

      const response = await privateAPI.post('/chat/saveMessage', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      return response.data;

    } catch (error) {
      console.error('ChatServices.saveMessage Error:', JSON.stringify({
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      }));
      throw error;
    }
  },

  async getAllUsers() {
    try {
      const response = await privateAPI.get('chat/getAllUser');
      return response.data;
    } catch (error) {
      console.error('Error fetching users', error);
    }
  },
  async updateMessage(chatId, data) {
    try {
      const res = await privateAPI.put(`/chat/edit/${chatId}`, data);
      return res.data;
    } catch (error) {
      console.error('ChatServices.updateMessage Error:', error.response?.data || error.message);
      throw error;
    }
  },
  async deleteChatProfile(chatSenderId, chatReceiverId) {
    try {
      const res = await privateAPI.post('/chat/deleteChatProfile', {
        chatSenderId,
        chatReceiverId,
      });
      return res.data;
    } catch (error) {
      console.error('ChatServices.deleteChatProfile Error:', error.response?.data || error.message);
      throw error;
    }
  },
};

// ==================
// AUDITION SERVICES
// ==================

export const AuditionServices = {
  getAuditionDetails: async () => {
    try {
      const response = await privateAPI.post(`/audition/getAuditionDetails`, {});
      return response;
    } catch (error) {
      throw new Error('Failed to get audition details');
    }
  },

  fetchSubcategories: async categoryId => {
    try {
      const response = await privateAPI.get(`/audition/professions/${categoryId}/sub-professions`);

      if (response.data?.status === 1 || Array.isArray(response.data)) {
        return response.data;
      } else {
        console.warn('No subcategories found');
        return [];
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
      throw error;
    }
  },

  fetchAudtionPost: async companyId => {
    try {
      const response = await privateAPI.get(`/audition/BySubprofession/${companyId}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching audition post:', error);
      throw error;
    }
  },

  fetchAuditionCategories: async () => {
    try {
      const response = AuditionCategories;
      return response;
    } catch (error) {
      throw error;
    }
  },

  fetchAuditionSubCategories: async () => {
    try {
      const response = AuditionSubCategories;
      return response;
    } catch (error) {
      throw error;
    }
  },

  fetchAuditionRoles: async () => {
    try {
      const response = await privateAPI.get('/audition/professions/sub-professions');
      const dataWithId = response.data.map(obj => ({
        ...obj,
        id: obj.subProfessionId,
      }));
      return dataWithId;
    } catch (error) {
      throw error;
    }
  },

  fetchProfessions: async () => {
    try {
      const response = await privateAPI.get(`/audition/professions`);
      return response.data;
    } catch (error) {
      console.error('Error fetching professions:', error);
      throw error;
    }
  },

  saveAuditionCompany: async data => {
    try {
      const response = await privateAPI.post('/api/companies/saveAuditionCompany', data);
      return response;
    } catch (error) {
      console.error('Error saving to backend');
      throw new Error(error);
    }
  },

  saveCartAudition: async (userId, companyId, subProfessionId, count) => {
    try {
      const response = await privateAPI.post(
        `/audition/cart?userId=${userId}&companyId=${companyId}&subProfessionId=${subProfessionId}&count=${count}`,
      );
      return response;
    } catch (error) {
      console.error('Error saving to backend');
      throw error;
    }
  },

  getCartItems: async (userId, companyId) => {
    try {
      const response = await privateAPI.get(
        `/audition/cart?userId=${userId}&companyId=${companyId}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteCartItems: async (userId, companyId, subProfessionId) => {
    try {
      const response = await privateAPI.delete(
        `/audition/cart/deleteItem?userId=${userId}&companyId=${companyId}&subProfessionId=${subProfessionId}`,
      );
      return response;
    } catch (error) {
      throw error;
    }
  },
  deleteAllItems: async (userId, companyId) => {
    try {
      const response = await privateAPI.delete(
        `/audition/cart/deleteAllItem?userId=${userId}&companyId=${companyId}`,
      );
      return response;
    } catch (error) {
      throw error;
    }
  },

  auditionLogin: async () => {
    try {
      const response = await privateAPI.post(`/api/companies/AuditionLogin`);
      return response.data;
    } catch (error) {
      console.error('Error in auditionLogin:', error.response?.data || error.message);
      throw error;
    }
  },

  statusChange: async (userId, companyId) => {
    try {
      const response = await privateAPI.post(
        `/api/companies/StatusChange?userId=${userId}&companyId=${companyId}`,
      );
      return response.data;
    } catch (error) {
      console.error('Error in statusChange:', error.response?.data || error.message);
      throw error;
    }
  },

  companyAuditionLogin: async (filmHookCode, designation, accessCode) => {
    try {
      const res = await privateAPI.post(
        `/api/companies/AuditionLogin`,
        {},
        {
          params: {
            filmHookCode,
            designation,
            accessCode,
          },
        },
      );
      return res.data;
    } catch (error) {
      throw error;
    }
  },


  deleteCompany: async (id) => {
    try {
      const res = await privateAPI.delete(`/api/companies/deleteCompany/${id}`);
      return res.data
    } catch (error) {
      console.error('deleteCompany error', error)
      throw error;
    }
  },

  getAuditionCompany: async companyId => {
    try {
      const res = await privateAPI.get(`/api/companies/Auditioncompany/${companyId}`);
      return res.data;
    } catch (error) {
      console.error('getAuditionCompany error:', error);
      throw error;
    }
  },

  assignAccessCode: async payload => {
    try {
      const response = await privateAPI.post(`/api/companies/assignAccessCode`, payload);
      return response.data;
    } catch (error) {
      console.error('Error assigning access code:', error);
      throw error;
    }
  },

  billPayment: async (projectId = 1, userId, selectedDays = 3) => {
    try {
      const response = await privateAPI.get(
        `/audition/auditionPayments?projectId=${projectId}&userId=${userId}&selectedDays=${selectedDays}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  toggleLike: async teamNeedId => {
    try {
      const userId = await getUserId();
      if (!userId) throw new Error('User ID not found in storage');

      const response = await privateAPI.post(
        `/audition/toggleLike?userId=${userId}&teamNeedId=${teamNeedId}`,
      );
      return response.data;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  },

  onSharePress: async (companyId, teamNeedId, professionId) => {
    const deepLink = `https://filmhookapps.com/audition-post/${companyId}/${teamNeedId}/${professionId}`;

    const options = {
      title: 'Check out this audition!',
      message: `🎬 Check out this audition on Filmhook:\n${deepLink}`,
    };

    try {
      await Share.share(options);
    } catch (error) {
      console.error('Error sharing audition:', error.message);
    }
  },

  addView: async (userId, teamNeedId) => {
    try {
      const response = await privateAPI.post(
        `/audition/addView?userId=${userId}&teamNeedId=${teamNeedId}`,
      );
      return response.data;
    } catch (error) {
      console.error('Error adding view:', error);
      throw error;
    }
  },

  fetchAuditionsByCompany: async (companyId, teamLeadId, professionId) => {
    try {
      const response = await privateAPI.get(
        `/audition/ByCompany?companyId=${companyId}&teamNeedId=${teamLeadId}&professionId=${professionId}`,
      );
      if (response.data.status === 1) {
        return response.data.data;
      } else {
        console.warn('No auditions found for this company');
        return [];
      }
    } catch (error) {
      console.error('Error fetching auditions by company:', error);
      throw error;
    }
  },
  deleteUserByRole: async roleId => {
    try {
      const response = await privateAPI.delete(
        `/api/companies/user?roleId=${encodeURIComponent(roleId)}`,
      );
      return response.data;
    } catch (error) {
      console.error('deleteUserByRole error:', error.response?.data || error.message);
      throw error;
    }
  },

  getMoviesByCategories: async id => {
    try {
      const response = await privateAPI.get(`/movies/categories`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getMoviesBySubcategories: async id => {
    try {
      const response = await privateAPI.get(`/movies/categories/${id}/subcategories`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getActivityHistory: async companyId => {
    try {
      const response = await privateAPI.get(
        `/audition/ByCompanyWithStatus?status=Success&companyId=${companyId}`,
      );
      return response.data.data;
    } catch (error) {
      console.error('Error fetching activity history:', error);
      throw error;
    }
  },

  getAssignedUsers: async (ownerId, companyId) => {
    try {
      const response = await privateAPI.get(
        `/api/companies/assigned?ownerId=${ownerId}&companyId=${companyId}`,
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching activity history:', error);
      throw error;
    }
  },

  deleteAssignedUser: async roleIds => {
    try {
      const response = await privateAPI.delete('/api/companies/deleteUser', {
        data: roleIds,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete users');
    }
  },

  removeAssignedUser: async AccessIds => {
    try {
      const response = await privateAPI.delete('/api/companies/remove-access', {
        data: AccessIds,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete users');
    }
  },
  editAccessCode: async (userId, designation, accessKey) => {
    try {
      const response = await privateAPI.put(
        `/api/companies/editAccessCode/${userId}`,
        {
          designation: designation.designation,
          accessKey: designation.accessKey,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
      return response.data;
    } catch (error) {
      console.error('Edit access code error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to update access code');
    }
  },

  companyDetails: async () => {
    try {
      const response = await privateAPI.get('/api/companies/companyDetails');
      return response.data;
    } catch (error) {
      console.error('Error fetching company details:', error);
      throw new Error('Failed to fetch company details');
    }
  },

  fetchAudtionPoststatus: async companyId => {
    try {
      const response = await privateAPI.get(`/audition/ByCompanyWithStatus`, {
        params: { companyId },
      });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching audition post:', error.response?.data || error.message);
      throw error;
    }
  },

  saveAudition: async payload => {
    try {
      const response = await privateAPI.post(`/audition/saveAuditions`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error saving audition:', error);
      throw error;
    }
  },

  deleteAuditionTeamNeed: async (teamNeedId, userId, companyId) => {

    try {
      const response = await privateAPI.delete('/audition/deleteAuditionTeamNeed', {
        params: {
          teamNeedId: teamNeedId,
          userId: userId,
          companyId: companyId,
        },
      });
      return response.data;
    } catch (error) {
      console.error(
        '❌ Failed to delete audition team need:',
        error.response?.data || error.message,
      );
      throw error;
    }
  },
  getUserByFhid: async filmHookCode => {
    try {
      const response = await privateAPI.get('/user/getUserByFhid', {
        params: { filmHookCode },
      });
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch user by FH ID:', error.response?.data || error.message);
      throw error;
    }
  },
};

// ==================
// SHOOTING LOCATIONS SERVICES
// ==================

export const shootingLocationServices = {
  getReviews: async (propertyId, userId) => {
    try {
      const response = await privateAPI.get(
        `/api/shooting-location/property/${propertyId}/${userId}`
      );
      return response.data.data;
    } catch (error) {
      console.error("Error fetching review:", error);
      throw new Error("Failed to fetch review");
    }
  },
  getPropertiesByIndustry: async ({ industryId, userId, startDate, endDate }) => {
    try {
      const payload = {
        industryId,
        userId,
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      };

      const response = await privateAPI.post(
        "/api/shooting-location/properties/byIndustry",
        payload
      );

      return response.data?.data || [];
    } catch (error) {
      console.error("Error fetching properties by industry:", error);
      throw new Error("Failed to fetch shooting locations");
    }
  },
  getAvailableDates: async ({ propertyId, slotType }) => {
    console.log("propertyId, slotType", propertyId, slotType)
    const response = await privateAPI.get(
      `/api/shooting-location/availableDates`,
      {
        params: {
          propertyId,
          slotType,
        },
      }
    );
    return Array.isArray(response.data) ? response.data : [];
  },

  postReview: async ({
    propertyId,
    userId,
    rating,
    reviewText,
    files = [],
  }) => {
    try {
      const formData = new FormData();

      formData.append("propertyId", propertyId);
      formData.append("userId", userId);
      formData.append("rating", rating);
      formData.append("reviewText", reviewText);

      files.forEach((file, index) => {
        formData.append("files", {
          uri: file.uri,
          name: file.fileName || `review_${index}.jpg`,
          type: file.type || "image/jpeg",
        });
      });

      const response = await privateAPI.post(
        "/api/shooting-location/review",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error posting review:", error);
      throw new Error("Failed to submit review");
    }
  },
  deleteReview: async ({ reviewId, userId }) => {
    try {
      const response = await privateAPI.delete(
        `/api/shooting-location/deleteReview`,
        {
          params: {
            reviewId,
            userId,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting review:", error);
      throw new Error("Failed to delete review");
    }
  },
  updateReview: async ({
    reviewId,
    propertyId,
    userId,
    rating,
    reviewText,
    files = [],
    deletedFileIds = [],
  }) => {
    try {
      const formData = new FormData();

      formData.append("reviewId", reviewId);
      formData.append("propertyId", propertyId);
      formData.append("userId", userId);
      formData.append("rating", rating);
      formData.append("reviewText", reviewText);

      // NEW FILES
      files.forEach((file) => {
        formData.append("files", {
          uri: file.uri,
          name: file.fileName || file.name || "image.jpg",
          type: file.type || "image/jpeg",
        });
      });

      if (deletedFileIds.length > 0) {
        formData.append("deletedFileIds", deletedFileIds.join(","));
      }

      const response = await privateAPI.put(
        "/api/shooting-location/updateReview",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Update review error:", error);
      throw error;
    }
  },
  replyToReview: async ({ reviewId, ownerUserId, replyText }) => {
    try {
      const response = await privateAPI.post(
        "/api/shooting-location/review/reply",
        {
          reviewId,
          ownerUserId,
          replyText,
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error replying to review:", error);
      throw new Error("Failed to reply to review");
    }
  },
  deleteReviewReply: async ({ reviewId, ownerUserId }) => {
    try {
      const response = await privateAPI.delete(
        `/api/shooting-location/review/reply`,
        {
          params: {
            reviewId,
            ownerUserId,
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error deleting review reply:", error);
      throw new Error("Failed to delete review reply");
    }
  },
  addReviewLike: async ({
    reviewId,
    userId,
    reactionType,
    likeId = null,
  }) => {
    try {
      const response = await privateAPI.post(
        "/user/post/addLike",
        {
          category: "REVIEW",
          likeId,
          userId,
          reviewId,
          reactionType,
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error liking review:", error);
      throw new Error("Failed to like review");
    }
  },
  togglePropertyLike: async ({ propertyId, userId }) => {
    try {
      const response = await privateAPI.post(
        `/api/shooting-location/addLike?propertyId=${propertyId}&userId=${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error toggling property like:", error);
      throw error;
    }
  },
  createBooking: async (payload) => {
    const response = await privateAPI.post(
      "/api/shooting-location/createBooking",
      payload
    );
    return response.data;
  },
  createPayment: async (payload) => {
    const response = await privateAPI.post(
      "/api/shooting-location/createPayment",
      payload
    );
    return response.data;
  },

  getSortedProperties: async ({
    sortBy,
    order,
    propertyType,
    priceType,
    industryId,
  }) => {
    const response = await privateAPI.get(
      "/api/shooting-location/properties/sort",
      {
        params: { sortBy, order, propertyType, priceType, industryId },
      }
    );

    return response.data?.data ?? [];
  },
  getShootingLocationsByUser: (userId) => {
    return privateAPI.get(`/api/shooting-location/user/${userId}`);
  },
  deleteShootingLocation: async (propertyId) => {
    const response = await privateAPI.delete(
      `/api/shooting-location/deleteProperty/${propertyId}`
    );
    return response.data;
  },
  getShootingLocationsFavorite: (userId) => {
    return privateAPI.get(
      "/api/shooting-location/getPropertiesByliked",
      {
        params: { userId }
      }
    );
  },

}
// ==================
// WALLET SERVICES
// ==================
export const WalletService = {

  getBookingsByOwner: (status, ownerId) => {
    return privateAPI.get(
      "/api/shooting-location/getBookingsByOwner",
      {
        params: {
          status: status,
          ownerId: ownerId
        }
      }
    );
  },
  updateBookingStatus: (bookingId, ownerId, status) => {
    return privateAPI.put(
      "/api/shooting-location/updateBookingStatus",
      null,
      {
        params: {
          bookingId: bookingId,
          ownerId: ownerId,
          status: status
        }
      }
    );
  }
};
// ==================
// LINK POSTS SERVICES
// ==================

export const LinkPostServices = {
  getWatchLaterList: async userId => {
    try {
      const response = await privateAPI.get(`/watchLater/${userId}`);
      return response.data || [];
    } catch (error) {
      console.error('Error fetching review:', error);
      throw new Error('Failed to fetch review');
    }
  },
};

// ==================
// MISC. SERVICES
// ==================

export const allCountries = {
  fetchCountries: async () => {
    try {
      const response = await privateAPI.get('/masterData/getAllCountry');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw new Error('Failed to fetch countries');
    }
  },
  fetchIndustryById: async countryId => {
    try {
      const response = await privateAPI.post(`/user/getIndustryByCountry`, {
        countryIds: [countryId],
      });
      return response.data.data[0].industryList || [];
    } catch (error) {
      console.error('Error fetching industries:', error);
      throw new Error('Failed to fetch industries');
    }
  },

  fetchAllPlatforms: async () => {
    try {
      const response = await privateAPI.get('/masterData/getAllPlatform');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching platforms:', error);
      throw new Error('Failed to fetch platforms');
    }
  },
};

// ==================
// SECURITY QUESTIONS SERVICES
// ==================

export const securityQuestionsServices = {
  fetchSecurityQuestions: async () => {
    try {
      const response = await privateAPI.get(
        `/api/security/securityQuestions`,
      );
      return response.data;
    } catch (error) {
      console.error('Error in statusChange:', error.response?.data || error.message);
      throw error;
    }
  },

  saveSecurityQuestions: async (payload) => {
    try {
      const response = await privateAPI.post('/api/security/saveSecurity', payload);
      return response;
    } catch (error) {
      console.log(error.response?.data);
      throw error;
    }
  },

  getMyQuestionsWithAnswer: async () => {
    try {
      const response = await privateAPI.get('/api/security/myQuestionsWithAnswers');
      return response.data.data

    } catch (error) {
      console.error('Error in statusChange:', error.response?.data || error.message);
      throw error;
    }
  },



  sendSecurityEmailOtp: async () => {
    try {
      const response = await privateAPI.post('/api/security/sendSeurityEmailOtp')
      return response.data;
    } catch (error) {
      console.log('Error sending Otp:', error?.response?.data || error.message);
      throw error;
    }
  },


  verifySecurityEmailOtp: async (otp) => {
    try {
      const response = await privateAPI.post(
        `/api/security/verifySeurityEmailOtp`,
        null,
        { params: { securityOtp: otp } }
      );
      return response;
    } catch (error) {
      console.log(error?.response?.data || error.message);
      throw error;
    }
  },
};


export const logoutService = {
  getDeviceList: async (userId) => {
    try {
      const response = await privateAPI.get(`/user/devices?userId=${userId}`)
      const devices = response.data.data || response.data || [];

      console.log('✅ Devices array:', devices);
      console.log('✅ Total devices:', devices.length);

      return devices;
    } catch (error) {
      console.log(error);
      throw new Error('Failed to fetch devices');
    }
  },

  logoutFromDevice: async (sessionToken) => {
    try {
      const response = await privateAPI.post('/user/logout', {}, {
        headers: {
          sessionToken: sessionToken
        }
      });

      return response.data;
    } catch (error) {
      console.error('❌ Failed to logout device:', error);
      console.error('❌ Error response:', error.response?.data);
      throw error;
    }
  }
}


// ==================
// CALL SERVICES
// ==================

export const CallServices = {
  endCall: async ({ userId, channelName, status, userName }) => {
    try {
      const response = await privateAPI.post('/api/call/end', {
        userId,
        channelName,
        status,
        userName: userName,
      });
      return response;
    } catch (error) {
      console.log('❌ endCall error:', error?.response?.data || error.message);
      throw error;
    }
  },

  getCallHistory: async (userId) => {
    try {
      const response = await privateAPI.post(`/api/call/history?userId=${userId}`)
      return response;
    } catch (error) {
      console.log(error);
      throw new Error('Failed to call history');
    }
  },
}

// ==================
// AUTHENTICATION SERVICES
// ==================

export const AuthenticationServices = {
  sessionLogout: async () => {
    try {
      const sessionToken = await AsyncStorage.getItem('token');
      const response = await privateAPI.post(
        '/user/logout',
        {},   // no body
        {
          headers: {
            sessionToken: sessionToken
          }
        }
      );

      return response.data;
    } catch (error) {
      console.log("Logout error:", error?.response?.data || error.message);
      throw error;
    }
  }
};

// ==================
// PROMOTE SERVICES
// ==================

export const PromoteServices = {

  getRecentPromote: async () => {
    try {
      const response = await privateAPI.get(`/api/promote/recent`);
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching promote post:', error);
      throw new Error('Failed to promote posts');
    }
  },

  getObjectiveTypes: async () => {
    try {
      const response = await privateAPI.get('/api/promote/getObjectiveTypes');
      return response?.data ?? [];
    } catch (error) {
      console.error('Error fetching promote objective types:', error);
      throw new Error(
        error?.response?.data?.message || 'Failed to promote objective types'
      );
    }
  },

  getValueByObject: async (categoryId) => {
    try {
      const response = await privateAPI.get(`/api/promote/category/${categoryId}`);
      return response?.data ?? [];
    } catch (error) {
      throw new Error(
        error?.response?.data?.message ||
        `API failed: ${error.response?.status} ${error.message}`
      );
    }
  },

  getFinalObjectValue: async (pageId) => {
    try {
      const response = await privateAPI.get(
        `/api/promote/page/${pageId}/details`
      );
      return response?.data ?? [];

    } catch (error) {

      throw new Error(
        error?.response?.data?.message ||
        'Failed to fetch page details'
      );
    }
  },


  uploadWithFetch: async (formData, userId) => {
    try {
      const response = await privateAPI.post(`/api/promote/save?userId=${userId}`, {
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Fetch error:', error);
      throw error;
    }
  },

  savePromote: async (formData, userId) => {
    try {
      // 🔍 Debug form-data
      for (let pair of formData.entries()) {
        console.log(`🧾 ${pair[0]}:`, pair[1]);
      }

      const response = await privateAPI.post(
        `/api/promote/save?userId=${userId}`,
        formData
      );

      return response.data;

    } catch (error) {
      console.error(
        '❌ Error saving promote:',
        error?.response?.data || error.message
      );
      throw error;
    }
  },

  saveTransaction: async (userId, promoteId, txnId) => {
    try {
      const response = await privateAPI.post(`/api/promote/pay/${userId}/${promoteId}/${txnId}`);
      return response?.data ?? [];
    } catch (error) {
      throw new Error(
        error?.response?.data?.message ||
        `API failed: ${error.response?.status} ${error.message}`
      );
    }
  },

}
