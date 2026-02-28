import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

let isRedirecting = false;
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use((config) => config, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    const isAuthCheck = error.config?.url?.includes('/auth/me');
    const isRefreshRequest = error.config?.url?.includes('/auth/refresh');
    const hasValidationErrors = error.response?.data?.errors?.length > 0;
    const isValidationError = error.response?.status === 400 && hasValidationErrors;
    const isContentFlagged = error.response?.data?.code === 'CONTENT_FLAGGED';

    if (error.response?.status === 401 && !originalRequest._retry && !isRefreshRequest) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axios.post('/api/auth/refresh', {}, { withCredentials: true });
        processQueue(null);
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;

        if (!isAuthCheck && !isRedirecting) {
          const currentPath = window.location.pathname;
          if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
            isRedirecting = true;
            toast.error('Session expired. Please login again');
            setTimeout(() => { 
              window.location.href = '/login'; 
              isRedirecting = false; 
            }, 100);
          }
        }
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 401 && !isAuthCheck && !isRedirecting && isRefreshRequest) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        isRedirecting = true;
        toast.error('Session expired. Please login again');
        setTimeout(() => { 
          window.location.href = '/login'; 
          isRedirecting = false; 
        }, 100);
      }
    } else if (error.response?.status === 403) {
      toast.error('Access denied');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    } else if (isContentFlagged) {
      toast.error(message, { duration: 5000 });
    } else if (!isAuthCheck && error.response?.status !== 404 && !isValidationError) {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (data) => api.post('/auth/verify-email', data),
  resendCode: (data) => api.post('/auth/resend-code', data),
  updateProfile: (data) => api.put('/auth/profile', data),
  updatePassword: (data) => api.put('/auth/password', data),
  updateAvatar: (formData) => api.put('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteAvatar: () => api.delete('/auth/avatar'),
  deleteAccount: (data) => api.delete('/auth/account', { data }),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.post(`/auth/reset-password/${token}`, data),
  requestEmailChange: (data) => api.post('/auth/request-email-change', data),
  confirmEmailChange: (data) => api.post('/auth/confirm-email-change', data),
};

export const subjectService = {
  getAll: (params) => api.get('/subjects', { params }),
  getBySlug: (slug) => api.get(`/subjects/${slug}`),
  getLessons: (slug, params) => api.get(`/subjects/${slug}/lessons`, { params }),
  getCategories: () => api.get('/subjects/categories'),
  create: (data) => api.post('/subjects', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
  toggleActive: (id) => api.put(`/subjects/${id}/toggle-active`),
  addTopic: (id, data) => api.post(`/subjects/${id}/topics`, data),
  removeTopic: (id, topicId) => api.delete(`/subjects/${id}/topics/${topicId}`),
};

export const lessonService = {
  getAll: (params) => api.get('/lessons', { params }),
  getBySlug: (slug) => api.get(`/lessons/${slug}`),
  create: (data) => api.post('/lessons', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
  updateStatus: (id, status) => api.put(`/lessons/${id}/status`, { status }),
  submitForVerification: (id) => api.post(`/lessons/${id}/submit-verification`),
  enroll: (id) => api.post(`/lessons/${id}/enroll`),
  toggleLike: (id) => api.post(`/lessons/${id}/like`),
  addResource: (id, data) => api.post(`/lessons/${id}/resources`, data),
  removeResource: (id, resourceId) => api.delete(`/lessons/${id}/resources/${resourceId}`),
  addExample: (id, data) => api.post(`/lessons/${id}/examples`, data),
  removeExample: (id, exampleId) => api.delete(`/lessons/${id}/examples/${exampleId}`),
  addQuestion: (id, data) => api.post(`/lessons/${id}/questions`, data),
  updateQuestion: (id, questionId, data) => api.put(`/lessons/${id}/questions/${questionId}`, data),
  removeQuestion: (id, questionId) => api.delete(`/lessons/${id}/questions/${questionId}`),
  submitAnswers: (id, data) => api.post(`/lessons/${id}/submit-answers`, data),
  getStudentAnswers: (id) => api.get(`/lessons/${id}/student-answers`),
  uploadThumbnail: (id, formData, onProgress) => api.post(`/lessons/${id}/thumbnail`, formData, { 
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  getComments: (id, params) => api.get(`/lessons/${id}/comments`, { params }),
  createComment: (id, data) => api.post(`/lessons/${id}/comments`, data),
  updateComment: (lessonId, commentId, data) => api.put(`/lessons/${lessonId}/comments/${commentId}`, data),
  deleteComment: (lessonId, commentId) => api.delete(`/lessons/${lessonId}/comments/${commentId}`),
  toggleCommentLike: (lessonId, commentId) => api.post(`/lessons/${lessonId}/comments/${commentId}/like`),
};

export const userService = {
  getTeachers: (params) => api.get('/users/teachers', { params }),
  getTeacherProfile: (id) => api.get(`/users/teachers/${id}`),
  getUserProfile: (id) => api.get(`/users/profile/${id}`),
  followTeacher: (id) => api.post(`/users/teachers/${id}/follow`),
  getFollowers: (id, params) => api.get(`/users/teachers/${id}/followers`, { params }),
  getFollowing: (params) => api.get('/users/following', { params }),
  getDashboard: () => api.get('/users/dashboard'),
};

export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getPendingTeachers: (params) => api.get('/admin/pending-teachers', { params }),
  verifyTeacher: (id, data) => api.put(`/admin/verify-teacher/${id}`, data),
  getPendingLessons: (params) => api.get('/admin/pending-lessons', { params }),
  verifyLesson: (id, data) => api.put(`/admin/verify-lesson/${id}`, data),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserDetails: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getFlaggedContent: (params) => api.get('/admin/flagged-content', { params }),
  reviewFlaggedContent: (id, data) => api.put(`/admin/flagged-content/${id}/review`, data),
};

export const chatService = {
  getConversations: (params) => api.get('/chat/conversations', { params }),
  getOrCreateConversation: (participantId) => api.get(`/chat/conversations/${participantId}`),
  getMessages: (conversationId, params) => api.get(`/chat/conversations/${conversationId}/messages`, { params }),
  sendMessage: (conversationId, data) => api.post(`/chat/conversations/${conversationId}/messages`, data),
  deleteMessage: (conversationId, messageId) => api.delete(`/chat/conversations/${conversationId}/messages/${messageId}`),
  markAsRead: (conversationId) => api.put(`/chat/conversations/${conversationId}/read`),
  deleteConversation: (conversationId) => api.delete(`/chat/conversations/${conversationId}`),
  getUnreadCount: () => api.get('/chat/unread-count'),
};

export const friendService = {
  sendRequest: (recipientId) => api.post('/friends/send', { recipientId }),
  acceptRequest: (requestId) => api.put(`/friends/accept/${requestId}`),
  rejectRequest: (requestId) => api.delete(`/friends/reject/${requestId}`),
  removeFriend: (friendId) => api.delete(`/friends/remove/${friendId}`),
  blockUser: (userId) => api.post(`/friends/block/${userId}`),
  unblockUser: (userId) => api.delete(`/friends/unblock/${userId}`),
  getFriends: (params) => api.get('/friends/list', { params }),
  getPendingRequests: (params) => api.get('/friends/pending', { params }),
  getSentRequests: (params) => api.get('/friends/sent', { params }),
  getBlockedUsers: () => api.get('/friends/blocked'),
  checkFriendship: (userId) => api.get(`/friends/check/${userId}`),
};

export const groupService = {
  createGroup: (data) => api.post('/groups', data),
  getGroups: (params) => api.get('/groups', { params }),
  getPublicGroups: (params) => api.get('/groups/public', { params }),
  getGroupById: (groupId) => api.get(`/groups/${groupId}`),
  updateGroup: (groupId, data) => api.put(`/groups/${groupId}`, data),
  updateGroupAvatar: (groupId, formData) => api.post(`/groups/${groupId}/avatar`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteGroupAvatar: (groupId) => api.delete(`/groups/${groupId}/avatar`),
  addMembers: (groupId, memberIds) => api.post(`/groups/${groupId}/members`, { memberIds }),
  removeMember: (groupId, memberId) => api.delete(`/groups/${groupId}/members/${memberId}`),
  updateMemberRole: (groupId, memberId, role) => api.put(`/groups/${groupId}/members/${memberId}/role`, { role }),
  leaveGroup: (groupId) => api.post(`/groups/${groupId}/leave`),
  joinGroup: (groupId) => api.post(`/groups/${groupId}/join`),
  deleteGroup: (groupId) => api.delete(`/groups/${groupId}`),
  getMessages: (groupId, params) => api.get(`/groups/${groupId}/messages`, { params }),
  sendMessage: (groupId, data) => api.post(`/groups/${groupId}/messages`, data),
  deleteMessage: (groupId, messageId) => api.delete(`/groups/${groupId}/messages/${messageId}`),
  markAsRead: (groupId) => api.put(`/groups/${groupId}/read`),
};

export const uploadService = {
  image: (formData, onProgress) => api.post('/upload/image', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  
  document: (formData, onProgress) => api.post('/upload/document', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  
  audio: (formData, onProgress) => api.post('/upload/audio', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  
  exercise: (formData, onProgress) => api.post('/upload/exercise', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  
  canvas: (imageData, folder) => api.post('/upload/canvas', { imageData, folder }),
  
  multiple: (formData, onProgress) => api.post('/upload/multiple', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  
  delete: (publicId, resourceType) => api.delete(`/upload/${publicId}`, { params: { resourceType } }),
};

export default api;