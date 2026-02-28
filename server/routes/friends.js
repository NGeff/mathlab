const express = require('express');
const router = express.Router();
const {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  blockUser,
  unblockUser,
  getFriends,
  getPendingRequests,
  getSentRequests,
  getBlockedUsers,
  checkFriendship,
} = require('../controllers/friendController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/send', sendFriendRequest);
router.put('/accept/:requestId', acceptFriendRequest);
router.delete('/reject/:requestId', rejectFriendRequest);
router.delete('/remove/:friendId', removeFriend);
router.post('/block/:userId', blockUser);
router.delete('/unblock/:userId', unblockUser);
router.get('/list', getFriends);
router.get('/pending', getPendingRequests);
router.get('/sent', getSentRequests);
router.get('/blocked', getBlockedUsers);
router.get('/check/:userId', checkFriendship);

module.exports = router;