import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Send, 
  Image as ImageIcon, 
  Mic, 
  Smile, 
  X, 
  Check, 
  CheckCheck, 
  Search,
  MoreVertical,
  ArrowLeft,
  Trash2,
  Reply,
  Loader,
  AlertCircle,
  UserPlus,
  Users,
  Settings,
  Ban,
  UserX,
  UserCheck,
  Edit,
  LogOut,
  Crown,
  Shield,
  Plus,
  Camera,
  Info,
  Bell,
  BellOff,
  Home,
  LayoutDashboard,
  Menu
} from 'lucide-react';
import { chatService, uploadService, friendService, groupService, userService } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/common/Avatar';
import { LoadingSpinner, PageLoader } from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export default function Chat() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { 
    socket, 
    isConnected,
    joinConversation, 
    leaveConversation,
    joinGroup,
    leaveGroup,
    sendMessage: socketSendMessage,
    sendGroupMessage: socketSendGroupMessage,
    markAsRead,
    markGroupAsRead,
    startTyping,
    stopTyping,
    startGroupTyping,
    stopGroupTyping,
    isUserOnline,
    typingUsers
  } = useSocket();

  const [activeTab, setActiveTab] = useState('chats');
  const [conversations, setConversations] = useState([]);
  const [groups, setGroups] = useState([]);
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [showMobileConversation, setShowMobileConversation] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showGroupSettingsModal, setShowGroupSettingsModal] = useState(false);
  const [showAddMembersModal, setShowAddMembersModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [friendshipStatus, setFriendshipStatus] = useState(null);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [showMenu, setShowMenu] = useState(false);

  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const messagesContainerRef = useRef(null);

  const participantId = searchParams.get('user');
  const groupId = searchParams.get('group');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (participantId && conversations.length > 0) {
      openConversationWithUser(participantId);
    }
  }, [participantId, conversations]);

  useEffect(() => {
    if (groupId && groups.length > 0) {
      openGroup(groupId);
    }
  }, [groupId, groups]);

  useEffect(() => {
    if (!socket || (!selectedConversation && !selectedGroup)) return;

    const handleNewMessage = (message) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
      
      if (message.sender._id !== user.id) {
        if (selectedConversation) {
          markAsRead(selectedConversation._id);
        }
      }
    };

    const handleNewGroupMessage = (message) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
      
      if (message.sender._id !== user.id && selectedGroup) {
        markGroupAsRead(selectedGroup._id);
      }
    };

    const handleMessageRead = ({ conversationId, userId }) => {
      if (conversationId === selectedConversation?._id) {
        setMessages(prev => prev.map(msg => {
          if (msg.sender._id === user.id && !msg.readBy.some(r => r.user._id === userId)) {
            return {
              ...msg,
              readBy: [...msg.readBy, { user: { _id: userId }, readAt: new Date() }]
            };
          }
          return msg;
        }));
      }
    };

    const handleGroupRead = ({ groupId, userId }) => {
      if (groupId === selectedGroup?._id) {
        setMessages(prev => prev.map(msg => {
          if (msg.sender._id === user.id && !msg.readBy.some(r => r.user._id === userId)) {
            return {
              ...msg,
              readBy: [...msg.readBy, { user: { _id: userId }, readAt: new Date() }]
            };
          }
          return msg;
        }));
      }
    };

    socket.on('message:new', handleNewMessage);
    socket.on('group:message:new', handleNewGroupMessage);
    socket.on('message:read', handleMessageRead);
    socket.on('group:read', handleGroupRead);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('group:message:new', handleNewGroupMessage);
      socket.off('message:read', handleMessageRead);
      socket.off('group:read', handleGroupRead);
    };
  }, [socket, selectedConversation, selectedGroup, user]);

  const fetchAllData = async () => {
    try {
      const [convRes, groupsRes, friendsRes, requestsRes, blockedRes] = await Promise.all([
        chatService.getConversations(),
        groupService.getGroups(),
        friendService.getFriends(),
        friendService.getPendingRequests(),
        friendService.getBlockedUsers()
      ]);
      
      setConversations(convRes.data.data);
      setGroups(groupsRes.data.data);
      setFriends(friendsRes.data.data);
      setPendingRequests(requestsRes.data.data);
      setBlockedUsers(blockedRes.data.data);
    } catch (err) {
      console.error('Error fetching data:', err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openConversationWithUser = async (userId) => {
    try {
      setMessagesLoading(true);
      const res = await chatService.getOrCreateConversation(userId);
      const conversation = res.data.data;
      
      setSelectedConversation(conversation);
      setSelectedGroup(null);
      setShowMobileConversation(true);
      
      if (selectedConversation) {
        leaveConversation(selectedConversation._id);
      }
      if (selectedGroup) {
        leaveGroup(selectedGroup._id);
      }
      
      joinConversation(conversation._id);
      await fetchMessages(conversation._id);
      
      const existingConv = conversations.find(c => c._id === conversation._id);
      if (!existingConv) {
        setConversations(prev => [conversation, ...prev]);
      }
    } catch (err) {
      console.error('Error opening conversation:', err);
      toast.error(err.response?.data?.message || 'Failed to open conversation');
    } finally {
      setMessagesLoading(false);
    }
  };

  const selectConversation = async (conversation) => {
    try {
      setMessagesLoading(true);
      setSelectedConversation(conversation);
      setSelectedGroup(null);
      setShowMobileConversation(true);
      
      if (selectedConversation) {
        leaveConversation(selectedConversation._id);
      }
      if (selectedGroup) {
        leaveGroup(selectedGroup._id);
      }
      
      joinConversation(conversation._id);
      await fetchMessages(conversation._id);
      markAsRead(conversation._id);
      
      setConversations(prev => prev.map(c => 
        c._id === conversation._id ? { ...c, unreadCount: 0 } : c
      ));
    } catch (err) {
      console.error('Error selecting conversation:', err);
      toast.error('Failed to load conversation');
    } finally {
      setMessagesLoading(false);
    }
  };

  const openGroup = async (gId) => {
    try {
      setMessagesLoading(true);
      const res = await groupService.getGroupById(gId);
      const group = res.data.data;
      
      setSelectedGroup(group);
      setSelectedConversation(null);
      setShowMobileConversation(true);
      
      if (selectedConversation) {
        leaveConversation(selectedConversation._id);
      }
      if (selectedGroup) {
        leaveGroup(selectedGroup._id);
      }
      
      joinGroup(group._id);
      await fetchGroupMessages(group._id);
      markGroupAsRead(group._id);
    } catch (err) {
      console.error('Error opening group:', err);
      toast.error('Failed to open group');
    } finally {
      setMessagesLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const res = await chatService.getMessages(conversationId);
      setMessages(res.data.data);
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      console.error('Error fetching messages:', err);
      toast.error('Failed to load messages');
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const res = await groupService.getMessages(groupId);
      setMessages(res.data.data);
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      console.error('Error fetching group messages:', err);
      toast.error('Failed to load messages');
    }
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    
    if (!messageInput.trim() && !audioBlob) return;
    if (!selectedConversation && !selectedGroup) return;
    
    const tempMessage = {
      _id: `temp-${Date.now()}`,
      content: messageInput.trim(),
      sender: { _id: user.id, name: user.name, avatar: user.avatar },
      createdAt: new Date(),
      type: 'text',
      readBy: [],
      replyTo: replyingTo,
      isTemp: true
    };
    
    setMessages(prev => [...prev, tempMessage]);
    const currentInput = messageInput.trim();
    setMessageInput('');
    setReplyingTo(null);
    
    setTimeout(() => {
      messageInputRef.current?.focus();
    }, 0);
    
    scrollToBottom();
    
    try {
      setSendingMessage(true);
      
      if (audioBlob) {
        await handleSendAudio();
        return;
      }
      
      const messageData = {
        content: currentInput,
        type: 'text',
        replyTo: replyingTo?._id
      };
      
      if (selectedConversation) {
        socketSendMessage(selectedConversation._id, messageData.content, 'text', null, messageData.replyTo);
        await chatService.sendMessage(selectedConversation._id, messageData);
        
        setConversations(prev => prev.map(c => {
          if (c._id === selectedConversation._id) {
            return {
              ...c,
              lastMessage: { content: messageData.content, sender: user.id },
              lastMessageAt: new Date()
            };
          }
          return c;
        }));
      } else if (selectedGroup) {
        socketSendGroupMessage(selectedGroup._id, messageData.content, 'text', null, messageData.replyTo);
        await groupService.sendMessage(selectedGroup._id, messageData);
        
        setGroups(prev => prev.map(g => {
          if (g._id === selectedGroup._id) {
            return {
              ...g,
              lastMessage: { content: messageData.content, sender: user.id },
              lastMessageAt: new Date()
            };
          }
          return g;
        }));
      }
      
      setMessages(prev => prev.filter(m => m._id !== tempMessage._id));
    } catch (err) {
      console.error('Error sending message:', err);
      toast.error(err.response?.data?.message || 'Failed to send message');
      setMessages(prev => prev.filter(m => m._id !== tempMessage._id));
    } finally {
      setSendingMessage(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }
    
    try {
      setUploadingImage(true);
      
      const formData = new FormData();
      formData.append('thumbnail', file);
      
      if (selectedConversation) {
        const uploadRes = await chatService.sendImageMessage(selectedConversation._id, formData);
        
        if (uploadRes.data.data) {
          setMessages(prev => [...prev, uploadRes.data.data]);
          scrollToBottom();
        }
        
        setConversations(prev => prev.map(c => {
          if (c._id === selectedConversation._id) {
            return {
              ...c,
              lastMessage: { content: '📷 Image', sender: user.id },
              lastMessageAt: new Date()
            };
          }
          return c;
        }));
      } else if (selectedGroup) {
        const uploadRes = await uploadService.image(formData);
        
        const messageData = {
          type: 'image',
          media: uploadRes.data.data,
          replyTo: replyingTo?._id
        };
        
        socketSendGroupMessage(selectedGroup._id, '📷 Image', 'image', uploadRes.data.data, messageData.replyTo);
        const res = await groupService.sendMessage(selectedGroup._id, messageData);
        
        if (res.data.data) {
          setMessages(prev => [...prev, res.data.data]);
          scrollToBottom();
        }
      }
      
      toast.success('Image sent!');
    } catch (err) {
      console.error('Error uploading image:', err);
      toast.error(err.response?.data?.message || 'Failed to send image');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setRecordingAudio(true);
      toast.success('Recording started');
    } catch (err) {
      console.error('Error starting recording:', err);
      toast.error('Could not access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setRecordingAudio(false);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingAudio(false);
    setAudioBlob(null);
    audioChunksRef.current = [];
  };

  const handleSendAudio = async () => {
    if (!audioBlob) return;
    
    try {
      setSendingMessage(true);
      
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');
      
      const uploadRes = await uploadService.audio(formData);
      
      const messageData = {
        type: 'audio',
        media: uploadRes.data.data,
        replyTo: replyingTo?._id
      };
      
      if (selectedConversation) {
        socketSendMessage(selectedConversation._id, '🎵 Audio', 'audio', uploadRes.data.data, messageData.replyTo);
        await chatService.sendMessage(selectedConversation._id, messageData);
      } else if (selectedGroup) {
        socketSendGroupMessage(selectedGroup._id, '🎵 Audio', 'audio', uploadRes.data.data, messageData.replyTo);
        await groupService.sendMessage(selectedGroup._id, messageData);
      }
      
      setAudioBlob(null);
      setReplyingTo(null);
      audioChunksRef.current = [];
      
      toast.success('Audio sent!');
    } catch (err) {
      console.error('Error sending audio:', err);
      toast.error('Failed to send audio');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleTyping = (e) => {
    setMessageInput(e.target.value);
    
    if (selectedConversation) {
      startTyping(selectedConversation._id);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(selectedConversation._id);
      }, 1000);
    } else if (selectedGroup) {
      startGroupTyping(selectedGroup._id);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        stopGroupTyping(selectedGroup._id);
      }, 1000);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!confirm('Delete this message?')) return;
    
    try {
      if (selectedConversation) {
        await chatService.deleteMessage(selectedConversation._id, messageId);
      } else if (selectedGroup) {
        await groupService.deleteMessage(selectedGroup._id, messageId);
      }
      
      setMessages(prev => prev.map(msg => 
        msg._id === messageId 
          ? { ...msg, content: 'Message deleted', deletedAt: new Date() }
          : msg
      ));
      toast.success('Message deleted');
    } catch (err) {
      console.error('Error deleting message:', err);
      toast.error('Failed to delete message');
    }
  };

  const handleDeleteConversation = async () => {
    if (!confirm('Delete this conversation? This cannot be undone.')) return;
    
    try {
      await chatService.deleteConversation(selectedConversation._id);
      setConversations(prev => prev.filter(c => c._id !== selectedConversation._id));
      setSelectedConversation(null);
      setMessages([]);
      setShowMobileConversation(false);
      toast.success('Conversation deleted');
    } catch (err) {
      console.error('Error deleting conversation:', err);
      toast.error('Failed to delete conversation');
    }
  };

  const handleSendFriendRequest = async (userId) => {
    try {
      await friendService.sendRequest(userId);
      toast.success('Friend request sent');
      checkFriendshipStatus(userId);
    } catch (err) {
      console.error('Error sending friend request:', err);
      toast.error(err.response?.data?.message || 'Failed to send request');
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      await friendService.acceptRequest(requestId);
      toast.success('Friend request accepted');
      fetchAllData();
    } catch (err) {
      console.error('Error accepting request:', err);
      toast.error('Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await friendService.rejectRequest(requestId);
      toast.success('Friend request rejected');
      fetchAllData();
    } catch (err) {
      console.error('Error rejecting request:', err);
      toast.error('Failed to reject request');
    }
  };

  const handleRemoveFriend = async (friendId) => {
    if (!confirm('Remove this friend?')) return;
    
    try {
      await friendService.removeFriend(friendId);
      toast.success('Friend removed');
      fetchAllData();
    } catch (err) {
      console.error('Error removing friend:', err);
      toast.error('Failed to remove friend');
    }
  };

  const handleBlockUser = async (userId) => {
    if (!confirm('Block this user?')) return;
    
    try {
      await friendService.blockUser(userId);
      toast.success('User blocked');
      fetchAllData();
      setShowProfileModal(false);
    } catch (err) {
      console.error('Error blocking user:', err);
      toast.error('Failed to block user');
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await friendService.unblockUser(userId);
      toast.success('User unblocked');
      fetchAllData();
    } catch (err) {
      console.error('Error unblocking user:', err);
      toast.error('Failed to unblock user');
    }
  };

  const checkFriendshipStatus = async (userId) => {
    try {
      const res = await friendService.checkFriendship(userId);
      setFriendshipStatus(res.data.data);
    } catch (err) {
      console.error('Error checking friendship:', err);
    }
  };

  const openProfile = async (userId) => {
    try {
      const res = await userService.getUserProfile(userId);
      setSelectedProfile(res.data.data);
      await checkFriendshipStatus(userId);
      setShowProfileModal(true);
    } catch (err) {
      console.error('Error loading profile:', err);
      toast.error('Failed to load profile');
    }
  };

  const handleCreateGroup = async (groupData) => {
    try {
      const res = await groupService.createGroup(groupData);
      setGroups(prev => [res.data.data, ...prev]);
      setShowCreateGroupModal(false);
      toast.success('Group created');
      openGroup(res.data.data._id);
    } catch (err) {
      console.error('Error creating group:', err);
      toast.error('Failed to create group');
    }
  };

  const handleUpdateGroup = async (groupId, updates) => {
    try {
      await groupService.updateGroup(groupId, updates);
      const res = await groupService.getGroupById(groupId);
      setSelectedGroup(res.data.data);
      setGroups(prev => prev.map(g => g._id === groupId ? res.data.data : g));
      toast.success('Group updated');
    } catch (err) {
      console.error('Error updating group:', err);
      toast.error('Failed to update group');
    }
  };

  const handleLeaveGroup = async (groupId) => {
    if (!confirm('Leave this group?')) return;
    
    try {
      await groupService.leaveGroup(groupId);
      setGroups(prev => prev.filter(g => g._id !== groupId));
      setSelectedGroup(null);
      setMessages([]);
      setShowMobileConversation(false);
      toast.success('Left group');
    } catch (err) {
      console.error('Error leaving group:', err);
      toast.error('Failed to leave group');
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!confirm('Delete this group? This cannot be undone.')) return;
    
    try {
      await groupService.deleteGroup(groupId);
      setGroups(prev => prev.filter(g => g._id !== groupId));
      setSelectedGroup(null);
      setMessages([]);
      setShowMobileConversation(false);
      toast.success('Group deleted');
    } catch (err) {
      console.error('Error deleting group:', err);
      toast.error('Failed to delete group');
    }
  };

  const handleAddMembers = async (groupId, memberIds) => {
    try {
      await groupService.addMembers(groupId, memberIds);
      const res = await groupService.getGroupById(groupId);
      setSelectedGroup(res.data.data);
      setGroups(prev => prev.map(g => g._id === groupId ? res.data.data : g));
      setShowAddMembersModal(false);
      toast.success('Members added');
    } catch (err) {
      console.error('Error adding members:', err);
      toast.error('Failed to add members');
    }
  };

  const handleRemoveMember = async (groupId, memberId) => {
    if (!confirm('Remove this member?')) return;
    
    try {
      await groupService.removeMember(groupId, memberId);
      const res = await groupService.getGroupById(groupId);
      setSelectedGroup(res.data.data);
      setGroups(prev => prev.map(g => g._id === groupId ? res.data.data : g));
      toast.success('Member removed');
    } catch (err) {
      console.error('Error removing member:', err);
      toast.error('Failed to remove member');
    }
  };

  const handleUpdateMemberRole = async (groupId, memberId, role) => {
    try {
      await groupService.updateMemberRole(groupId, memberId, role);
      const res = await groupService.getGroupById(groupId);
      setSelectedGroup(res.data.data);
      setGroups(prev => prev.map(g => g._id === groupId ? res.data.data : g));
      toast.success('Role updated');
    } catch (err) {
      console.error('Error updating role:', err);
      toast.error('Failed to update role');
    }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatLastSeen = (lastSeen) => {
    if (!lastSeen) return 'Last seen recently';
    
    const now = new Date();
    const lastSeenDate = new Date(lastSeen);
    const diffMs = now - lastSeenDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Last seen just now';
    if (diffMins < 60) return `Last seen ${diffMins}m ago`;
    if (diffHours < 24) return `Last seen ${diffHours}h ago`;
    if (diffDays < 7) return `Last seen ${diffDays}d ago`;
    
    return `Last seen ${lastSeenDate.toLocaleDateString()}`;
  };

  const filteredConversations = conversations.filter(conv => 
    conv.participant?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter(group =>
    group.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFriends = friends.filter(friend =>
    friend.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isTyping = selectedConversation && typingUsers[selectedConversation.participant?._id];
  const isGroupTyping = selectedGroup && Object.values(typingUsers).some(name => name);

  const getCurrentUserRole = () => {
    if (!selectedGroup) return null;
    const member = selectedGroup.members?.find(m => m.user._id === user.id || m.user === user.id);
    return member?.role;
  };

  const isGroupAdmin = getCurrentUserRole() === 'admin';
  const isGroupCreator = selectedGroup?.creator === user.id || selectedGroup?.creator?._id === user.id;

  if (loading) return <PageLoader />;

  return (
    <div className="fixed inset-0 bg-slate-50 flex flex-col overflow-hidden">
      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className={`w-full md:w-96 bg-white border-r border-slate-200 flex flex-col ${showMobileConversation ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex-shrink-0 p-3 sm:p-4 border-b border-slate-200 bg-gradient-to-r from-indigo-600 to-purple-600">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-lg sm:text-xl font-bold text-white">Messages</h1>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <Menu className="w-5 h-5 text-white" />
                </button>
                
                {showMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                      <button
                        onClick={() => {
                          navigate('/');
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                      >
                        <Home className="w-4 h-4" />
                        Home
                      </button>
                      <button
                        onClick={() => {
                          navigate('/dashboard');
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                      </button>
                      <button
                        onClick={() => {
                          navigate('/profile');
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                      >
                        <Settings className="w-4 h-4" />
                        Profile Settings
                      </button>
                      <div className="border-t border-slate-200 my-1" />
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          handleLogout();
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
            
            <div className="flex gap-1.5 sm:gap-2 mb-3">
              <button
                onClick={() => setActiveTab('chats')}
                className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'chats' ? 'bg-white text-indigo-600' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                Chats
              </button>
              <button
                onClick={() => setActiveTab('groups')}
                className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'groups' ? 'bg-white text-indigo-600' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                Groups
              </button>
              <button
                onClick={() => setActiveTab('friends')}
                className={`flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'friends' ? 'bg-white text-indigo-600' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                Friends
              </button>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-white rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-white/50 text-xs sm:text-sm"
              />
            </div>

            {activeTab === 'groups' && (
              <button
                onClick={() => setShowCreateGroupModal(true)}
                className="w-full mt-3 px-3 sm:px-4 py-1.5 sm:py-2 bg-white text-indigo-600 rounded-xl font-semibold text-xs sm:text-sm hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Create Group
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto min-h-0">
            {activeTab === 'chats' && (
              <>
                {filteredConversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-6 sm:p-8 text-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                      <Search className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" />
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 font-medium">No conversations found</p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">Start a new conversation to get started</p>
                  </div>
                ) : (
                  filteredConversations.map((conv) => (
                    <div
                      key={conv._id}
                      onClick={() => selectConversation(conv)}
                      className={`flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-100 transition-colors ${
                        selectedConversation?._id === conv._id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <Avatar 
                          name={conv.participant?.name || 'Deleted User'} 
                          src={conv.participant?.avatar?.url} 
                          size="lg" 
                        />
                        {conv.participant && isUserOnline(conv.participant._id) && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                          <h3 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                            {conv.participant?.name || 'Deleted User'}
                          </h3>
                          {conv.lastMessageAt && (
                            <span className="text-[10px] sm:text-xs text-slate-500 flex-shrink-0 ml-2">
                              {formatTime(conv.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <p className="text-xs sm:text-sm text-slate-600 truncate flex-1">
                            {conv.lastMessage?.sender === user.id && (
                              <span className="mr-1">
                                {conv.lastMessage?.readBy?.length > 1 ? (
                                  <CheckCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 inline text-blue-500" />
                                ) : (
                                  <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 inline text-slate-400" />
                                )}
                              </span>
                            )}
                            {conv.lastMessage?.content || 'No messages yet'}
                          </p>
                          
                          {conv.unreadCount > 0 && (
                            <span className="flex-shrink-0 ml-2 px-1.5 sm:px-2 py-0.5 bg-indigo-600 text-white text-[10px] sm:text-xs font-bold rounded-full min-w-[18px] sm:min-w-[20px] text-center">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === 'groups' && (
              <>
                {filteredGroups.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-6 sm:p-8 text-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                      <Users className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" />
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 font-medium">No groups found</p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">Create a group to start collaborating</p>
                  </div>
                ) : (
                  filteredGroups.map((group) => (
                    <div
                      key={group._id}
                      onClick={() => openGroup(group._id)}
                      className={`flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-100 transition-colors ${
                        selectedGroup?._id === group._id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                          {group.avatar?.url ? (
                            <img src={group.avatar.url} alt="" className="w-full h-full rounded-full object-cover" />
                          ) : (
                            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                          )}
                        </div>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                          <h3 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                            {group.name}
                          </h3>
                          {group.lastMessageAt && (
                            <span className="text-[10px] sm:text-xs text-slate-500 flex-shrink-0 ml-2">
                              {formatTime(group.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <p className="text-xs sm:text-sm text-slate-600 truncate flex-1">
                            {group.lastMessage?.content || `${group.members?.length || 0} members`}
                          </p>
                          
                          {group.unreadCount > 0 && (
                            <span className="flex-shrink-0 ml-2 px-1.5 sm:px-2 py-0.5 bg-indigo-600 text-white text-[10px] sm:text-xs font-bold rounded-full min-w-[18px] sm:min-w-[20px] text-center">
                              {group.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === 'friends' && (
              <>
                {pendingRequests.length > 0 && (
                  <div className="p-3 sm:p-4 bg-amber-50 border-b border-amber-200">
                    <h3 className="text-xs sm:text-sm font-semibold text-amber-900 mb-2 sm:mb-3 flex items-center gap-2">
                      <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      Pending Requests ({pendingRequests.length})
                    </h3>
                    <div className="space-y-2">
                      {pendingRequests.map((req) => (
                        <div key={req._id} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-white rounded-lg">
                          <Avatar name={req.requester?.name} src={req.requester?.avatar?.url} size="md" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs sm:text-sm text-slate-900 truncate">{req.requester?.name}</p>
                            <p className="text-[10px] sm:text-xs text-slate-500">Wants to be friends</p>
                          </div>
                          <div className="flex gap-1.5 sm:gap-2">
                            <button
                              onClick={() => handleAcceptRequest(req._id)}
                              className="p-1.5 sm:p-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                            >
                              <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                            <button
                              onClick={() => handleRejectRequest(req._id)}
                              className="p-1.5 sm:p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                            >
                              <UserX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {blockedUsers.length > 0 && (
                  <div className="p-3 sm:p-4 bg-red-50 border-b border-red-200">
                    <h3 className="text-xs sm:text-sm font-semibold text-red-900 mb-2 sm:mb-3 flex items-center gap-2">
                      <Ban className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      Blocked Users ({blockedUsers.length})
                    </h3>
                    <div className="space-y-2">
                      {blockedUsers.map((blocked) => (
                        <div key={blocked._id} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-white rounded-lg">
                          <Avatar name={blocked.name} src={blocked.avatar?.url} size="md" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs sm:text-sm text-slate-900 truncate">{blocked.name}</p>
                          </div>
                          <button
                            onClick={() => handleUnblockUser(blocked._id)}
                            className="px-2 sm:px-3 py-1 sm:py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors"
                          >
                            Unblock
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {filteredFriends.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-6 sm:p-8 text-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                      <UserPlus className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" />
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 font-medium">No friends yet</p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">Add friends to start chatting</p>
                  </div>
                ) : (
                  filteredFriends.map((friend) => (
                    <div
                      key={friend._id}
                      className="flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-100 transition-colors"
                    >
                      <div className="relative flex-shrink-0">
                        <Avatar name={friend.name} src={friend.avatar?.url} size="lg" />
                        {isUserOnline(friend._id) && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900 truncate">{friend.name}</h3>
                        <p className="text-xs sm:text-sm text-slate-500 truncate">
                          {isUserOnline(friend._id) ? 'Online' : formatLastSeen(friend.lastSeen)}
                        </p>
                      </div>
                      
                      <div className="flex gap-1.5 sm:gap-2">
                        <button
                          onClick={() => openConversationWithUser(friend._id)}
                          className="p-1.5 sm:p-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg transition-colors"
                        >
                          <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                        <button
                          onClick={() => openProfile(friend._id)}
                          className="p-1.5 sm:p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                        >
                          <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>

        <div className={`flex-1 flex flex-col bg-slate-50 min-h-0 ${!showMobileConversation ? 'hidden md:flex' : 'flex'}`}>
          {selectedConversation || selectedGroup ? (
            <>
              <div className="flex-shrink-0 bg-white border-b border-slate-200 px-3 sm:px-4 py-2.5 sm:py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <button 
                      onClick={() => setShowMobileConversation(false)}
                      className="md:hidden p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg flex-shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    
                    {selectedConversation ? (
                      <>
                        <div 
                          className="relative cursor-pointer flex-shrink-0"
                          onClick={() => openProfile(selectedConversation.participant._id)}
                        >
                          <Avatar 
                            name={selectedConversation.participant?.name || 'Deleted User'} 
                            src={selectedConversation.participant?.avatar?.url} 
                            size="md" 
                          />
                          {selectedConversation.participant && isUserOnline(selectedConversation.participant._id) && (
                            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full"></div>
                          )}
                        </div>
                        
                        <div className="min-w-0">
                          <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                            {selectedConversation.participant?.name || 'Deleted User'}
                          </h2>
                          <p className="text-[10px] sm:text-xs text-slate-500 truncate">
                            {selectedConversation.participant && isUserOnline(selectedConversation.participant._id) 
                              ? 'Online' 
                              : formatLastSeen(selectedConversation.participant?.lastSeen)}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div 
                          className="relative cursor-pointer flex-shrink-0"
                          onClick={() => setShowGroupModal(true)}
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                            {selectedGroup.avatar?.url ? (
                              <img src={selectedGroup.avatar.url} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                            )}
                          </div>
                        </div>
                        
                        <div className="min-w-0">
                          <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">{selectedGroup.name}</h2>
                          <p className="text-[10px] sm:text-xs text-slate-500 truncate">{selectedGroup.members?.length || 0} members</p>
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    {selectedConversation && (
                      <button 
                        onClick={handleDeleteConversation}
                        className="p-1.5 sm:p-2 hover:bg-red-50 rounded-lg transition-colors group"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600 group-hover:text-red-600" />
                      </button>
                    )}
                    
                    {selectedGroup && (
                      <>
                        {(isGroupAdmin || isGroupCreator) && (
                          <button
                            onClick={() => setShowGroupSettingsModal(true)}
                            className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                          </button>
                        )}
                        <button
                          onClick={() => setShowGroupModal(true)}
                          className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Info className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div 
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 min-h-0"
              >
                {messagesLoading ? (
                  <div className="flex justify-center items-center h-full">
                    <LoadingSpinner />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center px-4">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                      <Send className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-1 sm:mb-2">No messages yet</h3>
                    <p className="text-xs sm:text-sm text-slate-600">Send a message to start the conversation</p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, index) => {
                      const isOwnMessage = msg.sender._id === user.id;
                      const showAvatar = index === 0 || messages[index - 1].sender._id !== msg.sender._id;
                      const isRead = msg.readBy?.length > 1;
                      
                      return (
                        <div key={msg._id} className={`flex gap-1.5 sm:gap-2 items-end ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} ${msg.isTemp ? 'opacity-50' : ''} group`}>
                          {!isOwnMessage && (
                            <div className="flex-shrink-0">
                              {showAvatar ? (
                                <Avatar name={msg.sender?.name || 'User'} src={msg.sender?.avatar?.url} size="sm" />
                              ) : (
                                <div className="w-6 h-6 sm:w-8 sm:h-8"></div>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-end gap-1.5 sm:gap-2 max-w-[85%] sm:max-w-[75%]">
                            {isOwnMessage && !msg.deletedAt && (
                              <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                <button 
                                  onClick={() => setReplyingTo(msg)}
                                  className="p-1 sm:p-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg transition-colors"
                                  title="Reply"
                                >
                                  <Reply className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-700" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteMessage(msg._id)}
                                  className="p-1 sm:p-1.5 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-700" />
                                </button>
                              </div>
                            )}
                            
                            <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                              {selectedGroup && !isOwnMessage && showAvatar && (
                                <span className="text-[10px] sm:text-xs font-semibold text-slate-700 mb-0.5 sm:mb-1 px-1">
                                  {msg.sender?.name}
                                </span>
                              )}
                              
                              {msg.replyTo && (
                                <div className={`mb-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[10px] sm:text-xs bg-slate-100 border-l-2 ${isOwnMessage ? 'border-indigo-500' : 'border-slate-400'}`}>
                                  <p className="font-semibold text-slate-700">{msg.replyTo.sender?.name}</p>
                                  <p className="text-slate-600 truncate">{msg.replyTo.content}</p>
                                </div>
                              )}
                              
                              <div 
                                className={`relative px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl ${
                                  isOwnMessage 
                                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white' 
                                    : 'bg-white border border-slate-200 text-slate-900'
                                } ${msg.deletedAt ? 'italic opacity-60' : ''}`}
                              >
                                {msg.type === 'image' && msg.media?.url && !msg.deletedAt && (
                                  <img 
                                    src={msg.media.url} 
                                    alt="Sent image" 
                                    className="max-w-full max-h-48 sm:max-h-64 rounded-lg mb-2 cursor-pointer hover:opacity-90"
                                    onClick={() => window.open(msg.media.url, '_blank')}
                                  />
                                )}
                                
                                {msg.type === 'audio' && msg.media?.url && !msg.deletedAt && (
                                  <audio controls className="max-w-full mb-2">
                                    <source src={msg.media.url} type="audio/webm" />
                                    Your browser does not support audio playback.
                                  </audio>
                                )}
                                
                                <p className="text-xs sm:text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                                
                                <div className={`flex items-center gap-1 mt-0.5 sm:mt-1 text-[10px] sm:text-xs ${isOwnMessage ? 'text-white/70' : 'text-slate-500'}`}>
                                  <span>{formatTime(msg.createdAt)}</span>
                                  {isOwnMessage && !msg.deletedAt && (
                                    isRead ? (
                                      <CheckCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-300" />
                                    ) : (
                                      <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                    )
                                  )}
                                </div>
                              </div>
                            </div>

                            {!isOwnMessage && !msg.deletedAt && (
                              <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                <button 
                                  onClick={() => setReplyingTo(msg)}
                                  className="p-1 sm:p-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg transition-colors"
                                  title="Reply"
                                >
                                  <Reply className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-700" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    
                    {(isTyping || isGroupTyping) && (
                      <div className="flex gap-1.5 sm:gap-2 items-center">
                        <Avatar 
                          name={selectedConversation?.participant?.name || 'User'} 
                          src={selectedConversation?.participant?.avatar?.url} 
                          size="sm" 
                        />
                        <div className="bg-white border border-slate-200 px-3 sm:px-4 py-2 sm:py-3 rounded-2xl">
                          <div className="flex gap-1">
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              <div className="flex-shrink-0 bg-white border-t border-slate-200 p-2.5 sm:p-4">
                {!isConnected && (
                  <div className="mb-2 sm:mb-3 p-2 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 text-amber-700 text-xs sm:text-sm">
                    <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span>Reconnecting to chat...</span>
                  </div>
                )}
                
                {replyingTo && (
                  <div className="mb-2 sm:mb-3 p-2 sm:p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2 sm:gap-3">
                    <Reply className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] sm:text-xs font-semibold text-slate-700">Replying to {replyingTo.sender?.name}</p>
                      <p className="text-xs sm:text-sm text-slate-600 truncate">{replyingTo.content}</p>
                    </div>
                    <button 
                      onClick={() => setReplyingTo(null)}
                      className="flex-shrink-0 p-1 hover:bg-slate-200 rounded"
                    >
                      <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" />
                    </button>
                  </div>
                )}
                
                {audioBlob && (
                  <div className="mb-2 sm:mb-3 p-2 sm:p-3 bg-green-50 rounded-lg border border-green-200 flex items-center gap-2 sm:gap-3">
                    <div className="flex-1 flex items-center gap-2">
                      <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                      <span className="text-xs sm:text-sm font-medium text-green-700">Audio recorded</span>
                    </div>
                    <button 
                      onClick={cancelRecording}
                      className="p-1.5 sm:p-2 hover:bg-green-100 rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-600" />
                    </button>
                    <button 
                      onClick={handleSendAudio}
                      disabled={sendingMessage}
                      className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs sm:text-sm font-semibold disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {sendingMessage ? <Loader className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> : <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                      Send
                    </button>
                  </div>
                )}
                
                <form onSubmit={handleSendMessage} className="flex items-end gap-1.5 sm:gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="flex-shrink-0 p-2 sm:p-3 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
                  >
                    {uploadingImage ? (
                      <Loader className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600 animate-spin" />
                    ) : (
                      <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                    )}
                  </button>
                  
                  <div className="flex-1 bg-slate-100 rounded-2xl flex items-end min-w-0">
                    <textarea
                      ref={messageInputRef}
                      value={messageInput}
                      onChange={handleTyping}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Type a message..."
                      className="flex-1 bg-transparent px-3 sm:px-4 py-2 sm:py-3 focus:outline-none resize-none text-xs sm:text-sm text-slate-900 min-w-0"
                      rows={1}
                      style={{
                        minHeight: '40px',
                        maxHeight: '100px',
                      }}
                      disabled={!isConnected}
                    />
                    
                    <button
                      type="button"
                      className="flex-shrink-0 p-2 sm:p-3 hover:bg-slate-200 rounded-xl transition-colors"
                    >
                      <Smile className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />                  
                    </button>
                  </div>
                  
                  {messageInput.trim() || audioBlob ? (
                    <button
                      type="submit"
                      disabled={sendingMessage || !isConnected}
                      className="flex-shrink-0 p-2 sm:p-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sendingMessage ? (
                        <Loader className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={recordingAudio ? stopRecording : startRecording}
                      className={`flex-shrink-0 p-2 sm:p-3 rounded-xl transition-all ${
                        recordingAudio 
                          ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse' 
                          : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white'
                      }`}
                    >
                      <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  )}
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-4 sm:mb-6">
                <Send className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-600" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">Welcome to Messages</h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-md">
                Select a conversation from the list or start a new one to begin chatting
              </p>
            </div>
          )}
        </div>
      </div>

      {showProfileModal && selectedProfile && (
        <ProfileModal
          profile={selectedProfile}
          friendshipStatus={friendshipStatus}
          onClose={() => {
            setShowProfileModal(false);
            setSelectedProfile(null);
            setFriendshipStatus(null);
          }}
          onSendRequest={handleSendFriendRequest}
          onRemoveFriend={handleRemoveFriend}
          onBlock={handleBlockUser}
          onMessage={openConversationWithUser}
        />
      )}

      {showGroupModal && selectedGroup && (
        <GroupInfoModal
          group={selectedGroup}
          currentUserRole={getCurrentUserRole()}
          onClose={() => setShowGroupModal(false)}
          onLeave={handleLeaveGroup}
          onRemoveMember={handleRemoveMember}
          onUpdateRole={handleUpdateMemberRole}
          onAddMembers={() => {
            setShowGroupModal(false);
            setShowAddMembersModal(true);
          }}
          isUserOnline={isUserOnline}
        />
      )}

      {showCreateGroupModal && (
        <CreateGroupModal
          friends={friends}
          onClose={() => setShowCreateGroupModal(false)}
          onCreate={handleCreateGroup}
        />
      )}

      {showGroupSettingsModal && selectedGroup && (
        <GroupSettingsModal
          group={selectedGroup}
          isCreator={isGroupCreator}
          onClose={() => setShowGroupSettingsModal(false)}
          onUpdate={handleUpdateGroup}
          onDelete={handleDeleteGroup}
        />
      )}

      {showAddMembersModal && selectedGroup && (
        <AddMembersModal
          group={selectedGroup}
          friends={friends}
          onClose={() => setShowAddMembersModal(false)}
          onAdd={handleAddMembers}
        />
      )}
    </div>
  );
}

function ProfileModal({ profile, friendshipStatus, onClose, onSendRequest, onRemoveFriend, onBlock, onMessage }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Profile</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center mb-4 sm:mb-6">
            <Avatar name={profile.name} src={profile.avatar?.url} size="xl" />
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-3 sm:mt-4">{profile.name}</h3>
            <p className="text-xs sm:text-sm text-slate-500">{profile.email}</p>
            {profile.bio && (
              <p className="text-center text-sm sm:text-base text-slate-600 mt-2 sm:mt-3 px-4">{profile.bio}</p>
            )}
            {profile.location && (
              <p className="text-xs sm:text-sm text-slate-500 mt-2">📍 {profile.location}</p>
            )}
          </div>

          <div className="space-y-2 sm:space-y-3">
            {friendshipStatus?.status === 'accepted' ? (
              <>
                <button
                  onClick={() => {
                    onMessage(profile._id);
                    onClose();
                  }}
                  className="w-full px-4 py-2.5 sm:py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                  Send Message
                </button>
                <button
                  onClick={() => onRemoveFriend(profile._id)}
                  className="w-full px-4 py-2.5 sm:py-3 bg-slate-100 hover:bg-red-50 text-red-600 rounded-xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
                >
                  <UserX className="w-4 h-4 sm:w-5 sm:h-5" />
                  Remove Friend
                </button>
              </>
            ) : friendshipStatus?.status === 'pending' ? (
              <div className="p-3 sm:p-4 bg-amber-50 rounded-lg text-center">
                <p className="text-xs sm:text-sm text-amber-700 font-semibold">Friend request pending</p>
              </div>
            ) : (
              <button
                onClick={() => onSendRequest(profile._id)}
                className="w-full px-4 py-2.5 sm:py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                Add Friend
              </button>
            )}

            <button
              onClick={() => onBlock(profile._id)}
              className="w-full px-4 py-2.5 sm:py-3 bg-slate-100 hover:bg-red-50 text-red-600 rounded-xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
            >
              <Ban className="w-4 h-4 sm:w-5 sm:h-5" />
              Block User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GroupInfoModal({ group, currentUserRole, onClose, onLeave, onRemoveMember, onUpdateRole, onAddMembers, isUserOnline }) {
  const [showMemberOptions, setShowMemberOptions] = useState(null);

  const isAdmin = currentUserRole === 'admin';
  const isCreator = currentUserRole === 'creator';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Group Info</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center mb-4 sm:mb-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-3 sm:mb-4">
              {group.avatar?.url ? (
                <img src={group.avatar.url} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <Users className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">{group.name}</h3>
            {group.description && (
              <p className="text-center text-sm sm:text-base text-slate-600 mt-2 px-4">{group.description}</p>
            )}
            <p className="text-xs sm:text-sm text-slate-500 mt-2">{group.members?.length || 0} members</p>
          </div>

          <div className="mb-4 sm:mb-6">
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <h4 className="text-sm sm:text-base font-semibold text-slate-900">Members</h4>
              {(isAdmin || isCreator) && (
                <button
                  onClick={onAddMembers}
                  className="text-xs sm:text-sm text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  Add
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {group.members?.map((member) => (
                <div key={member._id || member.user?._id} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 hover:bg-slate-50 rounded-lg">
                  <div className="relative flex-shrink-0">
                    <Avatar 
                      name={member.user?.name || 'User'} 
                      src={member.user?.avatar?.url} 
                      size="md" 
                    />
                    {isUserOnline(member.user?._id || member.user) && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs sm:text-sm text-slate-900 truncate">
                      {member.user?.name || 'User'}
                    </p>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {member.role === 'admin' && (
                        <span className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded font-semibold">
                          Admin
                        </span>
                      )}
                      {(member.user?._id || member.user) === group.creator && (
                        <span className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 bg-amber-100 text-amber-700 rounded font-semibold flex items-center gap-1">
                          <Crown className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          Creator
                        </span>
                      )}
                    </div>
                  </div>

                  {(isAdmin || isCreator) && (member.user?._id || member.user) !== group.creator && (
                    <div className="relative flex-shrink-0">
                      <button
                        onClick={() => setShowMemberOptions(showMemberOptions === member._id ? null : member._id)}
                        className="p-1.5 sm:p-2 hover:bg-slate-200 rounded-lg"
                      >
                        <MoreVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>

                      {showMemberOptions === member._id && (
                        <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-10 min-w-[140px] sm:min-w-[150px]">
                          {member.role !== 'admin' && (
                            <button
                              onClick={() => {
                                onUpdateRole(group._id, member.user._id || member.user, 'admin');
                                setShowMemberOptions(null);
                              }}
                              className="w-full px-3 sm:px-4 py-1.5 sm:py-2 text-left text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-2"
                            >
                              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              Make Admin
                            </button>
                          )}
                          {member.role === 'admin' && (
                            <button
                              onClick={() => {
                                onUpdateRole(group._id, member.user._id || member.user, 'member');
                                setShowMemberOptions(null);
                              }}
                              className="w-full px-3 sm:px-4 py-1.5 sm:py-2 text-left text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-2"
                            >
                              <UserX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              Remove Admin
                            </button>
                          )}
                          <button
                            onClick={() => {
                              onRemoveMember(group._id, member.user._id || member.user);
                              setShowMemberOptions(null);
                            }}
                            className="w-full px-3 sm:px-4 py-1.5 sm:py-2 text-left text-xs sm:text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
                          >
                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onLeave(group._id)}
            className="w-full px-4 py-2.5 sm:py-3 bg-slate-100 hover:bg-red-50 text-red-600 rounded-xl font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
            Leave Group
          </button>
        </div>
      </div>
    </div>
  );
}

function CreateGroupModal({ friends, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isPrivate, setIsPrivate] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Group name is required');
      return;
    }

    onCreate({
      name: name.trim(),
      description: description.trim(),
      memberIds: selectedMembers,
      isPrivate
    });
  };

  const toggleMember = (friendId) => {
    setSelectedMembers(prev => 
      prev.includes(friendId) 
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Create Group</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Group Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs sm:text-sm"
                placeholder="Enter group name"
                required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none text-xs sm:text-sm"
                rows={3}
                placeholder="Enter group description"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 rounded"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-700">Private Group</span>
              </label>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-1 ml-5 sm:ml-6">Only members can see and join</p>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Add Members ({selectedMembers.length})</label>
              <div className="max-h-40 sm:max-h-48 overflow-y-auto space-y-1.5 sm:space-y-2 border border-slate-200 rounded-lg p-2">
                {friends.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500 text-center py-3 sm:py-4">No friends to add</p>
                ) : (
                  friends.map((friend) => (
                    <label
                      key={friend._id}
                      className="flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 hover:bg-slate-50 rounded-lg cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(friend._id)}
                        onChange={() => toggleMember(friend._id)}
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 rounded"
                      />
                      <Avatar name={friend.name} src={friend.avatar?.url} size="sm" />
                      <span className="text-xs sm:text-sm font-medium text-slate-900">{friend.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="flex gap-2 sm:gap-3 pt-2 sm:pt-4">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2 sm:py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs sm:text-sm transition-colors">
                Cancel
              </button>
              <button type="submit" className="flex-1 px-4 py-2 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold text-xs sm:text-sm transition-all">
                Create Group
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function GroupSettingsModal({ group, isCreator, onClose, onUpdate, onDelete }) {
  const [name, setName] = useState(group.name || '');
  const [description, setDescription] = useState(group.description || '');
  const [isPrivate, setIsPrivate] = useState(group.isPrivate || false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const updates = {
        name: name.trim(),
        description: description.trim(),
        isPrivate
      };

      await onUpdate(group._id, updates);

      if (avatarFile) {
        setUploading(true);
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        await groupService.updateGroupAvatar(group._id, formData);
        setUploading(false);
      }

      toast.success('Group updated');
      onClose();
    } catch (err) {
      console.error('Error updating group:', err);
      toast.error('Failed to update group');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Group Settings</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Group Avatar</label>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  {group.avatar?.url ? (
                    <img src={group.avatar.url} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <Users className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  )}
                </div>
                <label className="px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5 sm:gap-2">
                  <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  Change Avatar
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Group Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 text-xs sm:text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 sm:mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 sm:py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none text-xs sm:text-sm"
                rows={3}
              />
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 rounded"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-700">Private Group</span>
              </label>
            </div>

            <div className="flex gap-2 sm:gap-3 pt-2 sm:pt-4">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2 sm:py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs sm:text-sm transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={uploading} className="flex-1 px-4 py-2 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold text-xs sm:text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {uploading ? <Loader className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </form>

          {isCreator && (
            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-200">
              <button
                onClick={() => onDelete(group._id)}
                className="w-full px-4 py-2.5 sm:py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                Delete Group
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddMembersModal({ group, friends, onClose, onAdd }) {
  const [selectedMembers, setSelectedMembers] = useState([]);

  const existingMemberIds = group.members?.map(m => m.user._id || m.user) || [];
  const availableFriends = friends.filter(f => !existingMemberIds.includes(f._id));

  const toggleMember = (friendId) => {
    setSelectedMembers(prev => 
      prev.includes(friendId) 
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const handleSubmit = () => {
    if (selectedMembers.length === 0) {
      toast.error('Please select at least one member');
      return;
    }

    onAdd(group._id, selectedMembers);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Add Members</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <div className="mb-3 sm:mb-4">
            <p className="text-xs sm:text-sm text-slate-600">
              Selected: {selectedMembers.length} member{selectedMembers.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="max-h-72 sm:max-h-96 overflow-y-auto space-y-1.5 sm:space-y-2 border border-slate-200 rounded-lg p-2 mb-4 sm:mb-6">
            {availableFriends.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 text-center py-6 sm:py-8">
                No friends available to add
              </p>
            ) : (
              availableFriends.map((friend) => (
                <label
                  key={friend._id}
                  className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(friend._id)}
                    onChange={() => toggleMember(friend._id)}
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 rounded"
                  />
                  <Avatar name={friend.name} src={friend.avatar?.url} size="md" />
                  <span className="text-xs sm:text-sm font-medium text-slate-900">{friend.name}</span>
                </label>
              ))
            )}
          </div>

          <div className="flex gap-2 sm:gap-3">
            <button onClick={onClose} className="flex-1 px-4 py-2 sm:py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs sm:text-sm transition-colors">
              Cancel
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={selectedMembers.length === 0}
              className="flex-1 px-4 py-2 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold text-xs sm:text-sm transition-all disabled:opacity-50"
            >
              Add Members
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}