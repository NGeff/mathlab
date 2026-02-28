import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import ReactMarkdown from 'react-markdown';
import { ChevronLeft, Heart, Eye, BookOpen, FileText, Music, Image as ImageIcon, Download, MessageSquare, Send, MoreVertical, Edit2, Trash2, Reply, ChevronDown, ChevronUp, Menu, Home, LayoutDashboard, Users, UserCircle, LogOut } from 'lucide-react';
import { lessonService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import QuestionDisplay from '../components/lessons/QuestionDisplay';
import toast from 'react-hot-toast';

function CommentItem({ comment, lessonId, onUpdate, onDelete, onReply, currentUserId, isLessonOwner, isAdmin }) {
  const [showReplies, setShowReplies] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [showMenu, setShowMenu] = useState(false);
  const [liked, setLiked] = useState(comment.likes?.includes(currentUserId));
  const [likeCount, setLikeCount] = useState(comment.likeCount || 0);

  const isCommentOwner = currentUserId === comment.user?._id;
  const canEdit = isCommentOwner || isAdmin;
  const canDelete = isCommentOwner || isLessonOwner || isAdmin;
  const hasReplies = comment.replies?.length > 0;

  const handleLike = async () => {
    try {
      const res = await lessonService.toggleCommentLike(lessonId, comment._id);
      setLiked(res.data.liked);
      setLikeCount(res.data.likeCount);
    } catch (err) { console.error(err); }
  };

  const handleUpdate = async () => {
    if (!editContent.trim()) return;
    try {
      await lessonService.updateComment(lessonId, comment._id, { content: editContent });
      onUpdate();
      setIsEditing(false);
      toast.success('Comment updated');
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this comment?')) return;
    try {
      await lessonService.deleteComment(lessonId, comment._id);
      onDelete();
      toast.success('Comment deleted');
    } catch (err) { console.error(err); }
  };

  return (
    <div className="py-3 sm:py-4 animate-fade-in">
      <div className="flex gap-2 sm:gap-3">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0 shadow-lg">
          {comment.user?.avatar?.url ? (
            <img src={comment.user.avatar.url} alt="" className="w-full h-full object-cover" />
          ) : comment.user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <span className="font-bold text-sm sm:text-base text-slate-900 truncate">{comment.user?.name}</span>
            {comment.user?.role === 'teacher' && <span className="badge badge-primary text-xs flex-shrink-0 whitespace-nowrap">Teacher</span>}
            {comment.user?.role === 'admin' && <span className="badge badge-purple text-xs flex-shrink-0 whitespace-nowrap">Admin</span>}
            <span className="text-xs text-slate-400 font-semibold flex-shrink-0 whitespace-nowrap">{new Date(comment.createdAt).toLocaleDateString()}</span>
            {comment.isEdited && <span className="text-xs text-slate-400 italic flex-shrink-0">(edited)</span>}
          </div>
          {isEditing ? (
            <div className="mt-2 space-y-2">
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="input w-full resize-none text-sm" rows={2} />
              <div className="flex flex-col sm:flex-row gap-2">
                <button onClick={handleUpdate} className="btn-primary btn-sm w-full sm:w-auto">Save</button>
                <button onClick={() => setIsEditing(false)} className="btn-ghost btn-sm w-full sm:w-auto">Cancel</button>
              </div>
            </div>
          ) : (
            <p className="text-sm sm:text-base text-slate-700 mt-1 break-words">{comment.content}</p>
          )}
          <div className="flex items-center gap-3 sm:gap-4 mt-2 flex-wrap">
            <button onClick={handleLike} className={`flex items-center gap-1 text-xs sm:text-sm transition-all ${liked ? 'text-red-500' : 'text-slate-500 hover:text-red-500'}`}>
              <Heart className={`w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 transition-all ${liked ? 'fill-current scale-110' : ''}`} /> 
              <span className="font-semibold">{likeCount}</span>
            </button>
            <button onClick={() => onReply(comment)} className="flex items-center gap-1 text-xs sm:text-sm text-slate-500 hover:text-indigo-500 font-semibold transition-colors">
              <Reply className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> 
              <span className="hidden xs:inline">Reply</span>
            </button>
            {(canEdit || canDelete) && (
              <div className="relative">
                <button onClick={() => setShowMenu(!showMenu)} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                  <MoreVertical className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute left-0 mt-1 bg-white rounded-xl shadow-glow border py-1 z-20 min-w-[120px]">
                      {canEdit && (
                        <button onClick={() => { setIsEditing(true); setShowMenu(false); }} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 w-full font-semibold transition-colors">
                          <Edit2 className="w-4 h-4 flex-shrink-0" /> Edit
                        </button>
                      )}
                      {canDelete && (
                        <button onClick={() => { handleDelete(); setShowMenu(false); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full font-semibold transition-colors">
                          <Trash2 className="w-4 h-4 flex-shrink-0" /> Delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
          {hasReplies && (
            <button onClick={() => setShowReplies(!showReplies)} className="flex items-center gap-1 text-xs sm:text-sm text-indigo-600 mt-2 font-semibold hover:text-indigo-700 transition-colors">
              {showReplies ? <ChevronUp className="w-4 h-4 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 flex-shrink-0" />}
              <span>{comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}</span>
            </button>
          )}
          {showReplies && comment.replies?.map((reply) => (
            <div key={reply._id} className="ml-2 sm:ml-4 mt-3 pl-2 sm:pl-4 border-l-2 border-indigo-100">
              <CommentItem comment={reply} lessonId={lessonId} onUpdate={onUpdate} onDelete={onDelete} onReply={onReply} currentUserId={currentUserId} isLessonOwner={isLessonOwner} isAdmin={isAdmin} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LessonView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [activeTab, setActiveTab] = useState('content');
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const res = await lessonService.getBySlug(slug);
        setLesson(res.data.data);
        setLiked(res.data.data.likes?.includes(user?.id));
        fetchComments(res.data.data._id);
      } catch (err) { console.error('Failed to fetch lesson:', err); }
      finally { setLoading(false); }
    };
    fetchLesson();
  }, [slug, user?.id]);

  const fetchComments = async (lessonId) => {
    setCommentsLoading(true);
    try {
      const res = await lessonService.getComments(lessonId || lesson._id);
      setComments(res.data.data);
    } catch (err) { console.error(err); }
    finally { setCommentsLoading(false); }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Please login to like lessons'); return; }
    try {
      const res = await lessonService.toggleLike(lesson._id);
      setLiked(res.data.liked);
      setLesson({ ...lesson, likeCount: res.data.likeCount });
    } catch (err) {}
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) { toast.error('Please login to enroll'); return; }
    try { await lessonService.enroll(lesson._id); toast.success('Enrolled successfully!'); } catch (err) {}
  };

  const handleSubmitAnswers = async (answers) => {
    try {
      const res = await lessonService.submitAnswers(lesson._id, { answers });
      toast.success(`Score: ${res.data.data.score}/${res.data.data.totalQuestions} (${res.data.data.percentage}%)`);
      return res.data.data;
    } catch (err) {
      console.error('Submit error:', err);
      toast.error('Failed to submit answers');
      return null;
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to comment'); return; }
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await lessonService.createComment(lesson._id, { content: newComment, parentCommentId: replyingTo?._id });
      setNewComment('');
      setReplyingTo(null);
      fetchComments();
      toast.success(replyingTo ? 'Reply posted' : 'Comment posted');
    } catch (err) { console.error(err); }
    finally { setSubmitting(false); }
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'pdf': case 'docx': case 'txt': case 'document': return FileText;
      case 'audio': return Music;
      case 'image': return ImageIcon;
      default: return FileText;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4 sm:space-y-6">
            <div className="h-5 sm:h-6 bg-slate-200 rounded w-24 sm:w-32 mb-4 sm:mb-6" />
            <div className="aspect-video bg-slate-200 rounded-xl sm:rounded-2xl mb-4 sm:mb-6" />
            <div className="h-6 sm:h-8 bg-slate-200 rounded w-2/3 mb-3 sm:mb-4" />
            <div className="h-4 bg-slate-200 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-12 sm:py-20">
          <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 text-slate-300 mx-auto mb-3 sm:mb-4 flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Lesson not found</h2>
          <button onClick={() => navigate('/subjects')} className="link text-sm sm:text-base">Browse subjects</button>
        </div>
      </div>
    );
  }

  const { title, description, content, video, teacher, subject, difficulty, views, likeCount, resources, examples, questions, thumbnail } = lesson;
  const isLessonOwner = user?.id === teacher?._id;
  const isAdmin = user?.role === 'admin';
  const hasQuestions = questions && questions.length > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-white truncate">Lesson</h1>
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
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
                    {isAuthenticated && (
                      <>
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
                            navigate('/chat');
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Messages
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => {
                        navigate('/teachers');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                    >
                      <Users className="w-4 h-4" />
                      Teachers
                    </button>
                    {isAuthenticated && (
                      <>
                        <button
                          onClick={() => {
                            navigate('/profile');
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                        >
                          <UserCircle className="w-4 h-4" />
                          Profile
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
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
        <button onClick={() => navigate(subject ? `/subjects/${subject.slug}` : '/subjects')} className="inline-flex items-center gap-2 text-sm sm:text-base text-slate-600 hover:text-indigo-600 mb-4 sm:mb-6 font-semibold transition-colors group">
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 group-hover:-translate-x-1 transition-transform" /> 
          <span className="truncate">Back to {subject?.name || 'Subjects'}</span>
        </button>
        
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {video?.url && video?.provider === 'youtube' ? (
                <div className="aspect-video bg-slate-900">
                  <ReactPlayer url={video.url} width="100%" height="100%" controls />
                </div>
              ) : thumbnail?.url ? (
                <div className="aspect-video bg-slate-900">
                  <img src={thumbnail.url} alt={title} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                  <div className="text-center text-slate-400">
                    <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 flex-shrink-0" />
                    <p className="font-semibold text-sm sm:text-base">No media available</p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <div className="flex flex-wrap gap-2 mb-3">
                {subject && (
                  <span className="badge text-xs sm:text-sm font-bold flex-shrink-0 whitespace-nowrap" style={{ backgroundColor: `${subject.color}20`, color: subject.color }}>
                    {subject.name}
                  </span>
                )}
                <span className="badge badge-gray capitalize text-xs sm:text-sm flex-shrink-0">{difficulty}</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-3 sm:mb-4 break-words">{title}</h1>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 lg:gap-6 text-xs sm:text-sm text-slate-600 mb-4 sm:mb-6">
                <span className="flex items-center gap-1 font-semibold whitespace-nowrap">
                  <Eye className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> {views || 0}
                </span>
                <span className="flex items-center gap-1 font-semibold whitespace-nowrap">
                  <Heart className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> {likeCount || 0}
                </span>
                {hasQuestions && (
                  <span className="flex items-center gap-1 font-semibold whitespace-nowrap">
                    <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> {questions.length}
                  </span>
                )}
                <span className="flex items-center gap-1 font-semibold whitespace-nowrap">
                  <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> {comments.length}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
                <button onClick={handleLike} className={`${liked ? 'btn-primary' : 'btn-outline'} group w-full sm:w-auto`}>
                  <Heart className={`w-4 h-4 flex-shrink-0 transition-all ${liked ? 'fill-current scale-110' : 'group-hover:scale-110'}`} /> 
                  <span>{liked ? 'Liked' : 'Like'}</span>
                </button>
                <button onClick={handleEnroll} className="btn-primary w-full sm:w-auto">Enroll Now</button>
                {isLessonOwner && (
                  <button onClick={() => navigate(`/lessons/${slug}/edit`)} className="btn-secondary w-full sm:w-auto">Edit Lesson</button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="flex border-b border-slate-200 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('content')}
                  className={`flex-1 min-w-[100px] px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap ${
                    activeTab === 'content'
                      ? 'text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Content
                </button>
                {hasQuestions && (
                  <button
                    onClick={() => setActiveTab('practice')}
                    className={`flex-1 min-w-[100px] px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap ${
                      activeTab === 'practice'
                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className="hidden xs:inline">Practice </span>({questions.length})
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`flex-1 min-w-[100px] px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap ${
                    activeTab === 'comments'
                      ? 'text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="hidden xs:inline">Comments </span>({comments.length})
                </button>
              </div>

              <div className="p-4 sm:p-6">
                {activeTab === 'content' && (
                  <>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                      </div>
                      <span className="truncate">About this lesson</span>
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 whitespace-pre-wrap leading-relaxed mb-4 sm:mb-6 break-words">{description}</p>
                    {content && (
                      <div className="prose prose-sm sm:prose prose-slate max-w-none prose-headings:text-slate-900 prose-p:text-slate-600 prose-strong:text-slate-900 prose-code:bg-slate-100 prose-code:px-1 prose-code:rounded prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:text-sm">
                        <ReactMarkdown>{content}</ReactMarkdown>
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'practice' && hasQuestions && (
                  <QuestionDisplay
                    questions={questions}
                    onSubmit={handleSubmitAnswers}
                  />
                )}

                {activeTab === 'comments' && (
                  <>
                    <form onSubmit={handleSubmitComment} className="mb-4 sm:mb-6">
                      {replyingTo && (
                        <div className="flex items-center gap-2 mb-2 text-xs sm:text-sm text-slate-600 bg-indigo-50 p-2 sm:p-3 rounded-xl font-semibold">
                          <Reply className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> 
                          <span className="flex-1 min-w-0 truncate">Replying to {replyingTo.user?.name}</span>
                          <button type="button" onClick={() => setReplyingTo(null)} className="text-slate-400 hover:text-slate-600 text-lg flex-shrink-0">&times;</button>
                        </div>
                      )}
                      <div className="flex gap-2 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0 shadow-lg">
                          {user?.avatar?.url ? <img src={user.avatar.url} alt="" className="w-full h-full object-cover" /> : user?.name?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <textarea 
                            value={newComment} 
                            onChange={(e) => setNewComment(e.target.value)} 
                            placeholder={isAuthenticated ? (replyingTo ? 'Write a reply...' : 'Write a comment...') : 'Login to comment'} 
                            className="input w-full text-sm resize-none" 
                            rows={3} 
                            disabled={!isAuthenticated} 
                          />
                          <div className="flex justify-end mt-2">
                            <button type="submit" disabled={!isAuthenticated || !newComment.trim() || submitting} className="btn-primary w-full sm:w-auto text-sm">
                              <Send className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> 
                              <span>{submitting ? 'Posting...' : 'Post'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                    {commentsLoading ? (
                      <div className="text-center py-6 sm:py-8 text-sm sm:text-base text-slate-500 font-semibold">Loading comments...</div>
                    ) : comments.length === 0 ? (
                      <div className="text-center py-6 sm:py-8 text-sm sm:text-base text-slate-500 font-semibold">No comments yet. Be the first to comment!</div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {comments.map((comment) => (
                          <CommentItem 
                            key={comment._id} 
                            comment={comment} 
                            lessonId={lesson._id} 
                            onUpdate={() => fetchComments()} 
                            onDelete={() => fetchComments()} 
                            onReply={setReplyingTo} 
                            currentUserId={user?.id} 
                            isLessonOwner={isLessonOwner} 
                            isAdmin={isAdmin} 
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {resources?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  <span className="truncate">Resources & Downloads</span>
                </h2>
                <div className="space-y-2 sm:space-y-3">
                  {resources.map((resource) => {
                    const Icon = getResourceIcon(resource.type);
                    return (
                      <a 
                        key={resource._id} 
                        href={resource.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex items-center gap-3 p-3 sm:p-4 bg-slate-50 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 border-2 border-slate-100 transition-all duration-300 group min-w-0"
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 group-hover:text-indigo-600 transition-colors flex-shrink-0" />
                        <span className="flex-1 min-w-0 text-sm sm:text-base text-slate-900 font-semibold group-hover:text-indigo-600 transition-colors truncate">{resource.title}</span>
                        <Download className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-y-0.5 transition-all flex-shrink-0" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
            
            {examples?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  <span className="truncate">Examples & Exercises</span>
                </h2>
                <div className="space-y-4 sm:space-y-6">
                  {examples.map((example, i) => (
                    <div key={example._id || i} className="p-3 sm:p-4 bg-gradient-to-br from-slate-50 to-indigo-50/30 rounded-xl border-2 border-slate-100 hover:border-indigo-200 transition-colors">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-2 break-words">{example.title}</h3>
                      {example.mediaUrl && (
                        <div className="mb-3">
                          <img src={example.mediaUrl} alt={example.title} className="max-w-full rounded-xl shadow-lg" />
                        </div>
                      )}
                      {example.svgIllustration && (
                        <div className="mb-3 overflow-x-auto" dangerouslySetInnerHTML={{ __html: example.svgIllustration }} />
                      )}
                      {example.content && (
                        <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-wrap leading-relaxed break-words">{example.content}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3 sm:mb-4">Instructor</h3>
              <button onClick={() => navigate(`/teachers/${teacher?._id}`)} className="flex items-center gap-3 sm:gap-4 group w-full text-left">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-lg sm:text-xl font-bold shadow-lg group-hover:scale-110 transition-transform flex-shrink-0">
                  {teacher?.avatar?.url ? (
                    <img src={teacher.avatar.url} alt="" className="w-full h-full object-cover" />
                  ) : teacher?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-indigo-600 transition-colors truncate">{teacher?.name}</p>
                  {teacher?.specializations?.length > 0 && (
                    <p className="text-xs sm:text-sm text-slate-500 font-semibold truncate">{teacher.specializations.slice(0, 2).join(', ')}</p>
                  )}
                </div>
              </button>
              {teacher?.bio && (
                <p className="text-xs sm:text-sm text-slate-600 mt-3 sm:mt-4 line-clamp-3 leading-relaxed">{teacher.bio}</p>
              )}
              <button onClick={() => navigate(`/teachers/${teacher?._id}`)} className="btn-outline w-full mt-3 sm:mt-4 text-sm sm:text-base">View Profile</button>
            </div>
            
            {subject?.topics?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3 sm:mb-4 truncate">Topics in {subject.name}</h3>
                <ul className="space-y-2">
                  {subject.topics.map((topic) => (
                    <li key={topic._id || topic.name} className="flex items-center gap-2 text-slate-600 text-xs sm:text-sm font-semibold hover:text-indigo-600 transition-colors min-w-0">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: subject.color }} />
                      <span className="truncate">{topic.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}