const express = require('express');
const router = express.Router();
const {
  createGroup,
  getGroups,
  getPublicGroups,
  getGroupById,
  updateGroup,
  updateGroupAvatar,
  deleteGroupAvatar,
  addMembers,
  removeMember,
  updateMemberRole,
  leaveGroup,
  joinGroup,
  deleteGroup,
  getGroupMessages,
  sendGroupMessage,
  deleteGroupMessage,
  markGroupAsRead,
} = require('../controllers/groupController');
const { protect } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

router.use(protect);

router.post('/', createGroup);
router.get('/', getGroups);
router.get('/public', getPublicGroups);
router.get('/:groupId', getGroupById);
router.put('/:groupId', updateGroup);
router.post('/:groupId/avatar', uploadAvatar, updateGroupAvatar);
router.delete('/:groupId/avatar', deleteGroupAvatar);
router.post('/:groupId/members', addMembers);
router.delete('/:groupId/members/:memberId', removeMember);
router.put('/:groupId/members/:memberId/role', updateMemberRole);
router.post('/:groupId/leave', leaveGroup);
router.post('/:groupId/join', joinGroup);
router.delete('/:groupId', deleteGroup);
router.get('/:groupId/messages', getGroupMessages);
router.post('/:groupId/messages', sendGroupMessage);
router.delete('/:groupId/messages/:messageId', deleteGroupMessage);
router.put('/:groupId/read', markGroupAsRead);

module.exports = router;