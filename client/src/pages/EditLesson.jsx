import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, FileText, Music, Image as ImageIcon, X, ArrowLeft, Eye, CheckCircle, XCircle, Clock, Menu, Home, LayoutDashboard, MessageSquare, Users, UserCircle, LogOut } from 'lucide-react';
import { lessonService, subjectService, uploadService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, PageLoader, UploadProgress } from '../components/common/LoadingSpinner';
import QuestionBuilder from '../components/lessons/QuestionBuilder';
import toast from 'react-hot-toast';

export default function EditLesson() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [lesson, setLesson] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});
  const [showMenu, setShowMenu] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    difficulty: 'beginner',
    content: '',
    tags: '',
    videoUrl: '',
    status: 'draft',
  });

  const [resources, setResources] = useState([]);
  const [examples, setExamples] = useState([]);
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lessonRes, subjectsRes] = await Promise.all([
          lessonService.getBySlug(slug),
          subjectService.getAll(),
        ]);

        const lessonData = lessonRes.data.data;
        setLesson(lessonData);
        setSubjects(subjectsRes.data.data);

        const teacherId = lessonData.teacher?._id || lessonData.teacher;
        const userId = user?.id || user?._id;

        if (teacherId !== userId && user?.role !== 'admin') {
          toast.error('You can only edit your own lessons');
          navigate('/dashboard');
          return;
        }

        setFormData({
          title: lessonData.title || '',
          description: lessonData.description || '',
          subject: lessonData.subject?._id || lessonData.subject || '',
          difficulty: lessonData.difficulty || 'beginner',
          content: lessonData.content || '',
          tags: lessonData.tags?.join(', ') || '',
          videoUrl: lessonData.video?.url || '',
          status: lessonData.status || 'draft',
        });

        setResources(lessonData.resources || []);
        setExamples(lessonData.examples || []);
        setQuestions(lessonData.questions || []);
      } catch (err) {
        toast.error('Lesson not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, navigate, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject) {
      toast.error('Please select a subject');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        examples: examples.filter((ex) => ex.title || ex.content),
      };
      const res = await lessonService.update(lesson._id, payload);
      setLesson(res.data.data);
      toast.success('Lesson updated!');
    } catch (err) {
      console.error('Update error:', err);
      toast.error('Failed to update lesson');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (type, file) => {
    const progressKey = type;
    setUploading((prev) => ({ ...prev, [type]: true }));
    setUploadProgress((prev) => ({ ...prev, [progressKey]: { progress: 0, fileName: file.name } }));
    
    const data = new FormData();
    data.append('thumbnail', file);
    
    try {
      const onProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress((prev) => ({ 
          ...prev, 
          [progressKey]: { progress: percentCompleted, fileName: file.name } 
        }));
      };

      await lessonService.uploadThumbnail(lesson._id, data, onProgress);
      toast.success('Thumbnail uploaded!');
      
      const res = await lessonService.getBySlug(slug);
      setLesson(res.data.data);
      
      setTimeout(() => {
        setUploadProgress((prev) => {
          const updated = { ...prev };
          delete updated[progressKey];
          return updated;
        });
      }, 2000);
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(err.response?.data?.message || 'Failed to upload thumbnail');
      setUploadProgress((prev) => {
        const updated = { ...prev };
        delete updated[progressKey];
        return updated;
      });
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleResourceUpload = async (file, resourceType) => {
    const progressKey = `resource_${resourceType}`;
    setUploading((prev) => ({ ...prev, [resourceType]: true }));
    setUploadProgress((prev) => ({ ...prev, [progressKey]: { progress: 0, fileName: file.name } }));
    
    const data = new FormData();
    
    if (resourceType === 'audio') {
      data.append('audio', file);
    } else if (resourceType === 'document') {
      data.append('file', file);
    } else {
      data.append('image', file);
    }
    
    try {
      const onProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress((prev) => ({ 
          ...prev, 
          [progressKey]: { progress: percentCompleted, fileName: file.name } 
        }));
      };

      let res;
      if (resourceType === 'audio') {
        res = await uploadService.audio(data, onProgress);
      } else if (resourceType === 'document') {
        res = await uploadService.document(data, onProgress);
      } else {
        res = await uploadService.image(data, onProgress);
      }

      const newResource = {
        title: file.name,
        type: resourceType,
        url: res.data.data.url,
        publicId: res.data.data.publicId,
      };
      
      const addRes = await lessonService.addResource(lesson._id, newResource);
      setResources(addRes.data.data.resources || [...resources, newResource]);
      toast.success('Resource added!');
      
      setTimeout(() => {
        setUploadProgress((prev) => {
          const updated = { ...prev };
          delete updated[progressKey];
          return updated;
        });
      }, 2000);
    } catch (err) {
      console.error('Resource upload error:', err);
      toast.error(err.response?.data?.message || 'Failed to upload resource');
      setUploadProgress((prev) => {
        const updated = { ...prev };
        delete updated[progressKey];
        return updated;
      });
    } finally {
      setUploading((prev) => ({ ...prev, [resourceType]: false }));
    }
  };

  const removeResource = async (resourceId) => {
    if (!confirm('Remove this resource?')) return;
    try {
      await lessonService.removeResource(lesson._id, resourceId);
      setResources(resources.filter((r) => r._id !== resourceId));
      toast.success('Resource removed');
    } catch (err) {
      console.error('Remove resource error:', err);
      toast.error('Failed to remove resource');
    }
  };

  const addExample = () => {
    setExamples([...examples, { title: '', content: '', svgIllustration: '' }]);
  };

  const updateExample = (index, field, value) => {
    const updated = [...examples];
    updated[index][field] = value;
    setExamples(updated);
  };

  const removeExample = async (index, exampleId) => {
    if (exampleId) {
      try {
        await lessonService.removeExample(lesson._id, exampleId);
        toast.success('Example removed');
      } catch (err) {
        console.error('Remove example error:', err);
        return;
      }
    }
    setExamples(examples.filter((_, i) => i !== index));
  };

  const handleAddQuestion = async (questionData) => {
    try {
      const res = await lessonService.addQuestion(lesson._id, questionData);
      setQuestions(res.data.data);
      toast.success('Question added!');
    } catch (err) {
      console.error('Error:', err);
      toast.error(err.response?.data?.message || 'Failed to add question');
    }
  };

  const handleUpdateQuestion = async (questionId, questionData) => {
    try {
      const res = await lessonService.updateQuestion(lesson._id, questionId, questionData);
      setQuestions(res.data.data);
      toast.success('Question updated!');
    } catch (err) {
      console.error('Error:', err);
      toast.error(err.response?.data?.message || 'Failed to update question');
    }
  };

  const handleRemoveQuestion = async (questionId) => {
    try {
      const res = await lessonService.removeQuestion(lesson._id, questionId);
      setQuestions(res.data.data);
      toast.success('Question removed!');
    } catch (err) {
      console.error('Error:', err);
      toast.error('Failed to remove question');
    }
  };

  const submitForVerification = async () => {
    if (!lesson.thumbnail?.url) {
      toast.error('Please upload a thumbnail before submitting for verification');
      return;
    }
    try {
      await lessonService.submitForVerification(lesson._id);
      toast.success('Lesson submitted for verification!');
      const res = await lessonService.getBySlug(slug);
      setLesson(res.data.data);
    } catch (err) {
      console.error('Submit error:', err);
      toast.error('Failed to submit for verification');
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      await lessonService.updateStatus(lesson._id, newStatus);
      setFormData({ ...formData, status: newStatus });
      setLesson({ ...lesson, status: newStatus });
      toast.success(newStatus === 'published' ? 'Lesson published!' : 'Lesson unpublished');
    } catch (err) {
      console.error('Status update error:', err);
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const deleteLesson = async () => {
    if (!confirm('Are you sure you want to delete this lesson? This cannot be undone.')) return;
    try {
      await lessonService.delete(lesson._id);
      toast.success('Lesson deleted');
      navigate('/dashboard');
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete lesson');
    }
  };

  const getVerificationBadge = () => {
    const status = lesson?.verification?.status;
    if (status === 'approved') {
      return <span className="badge badge-success text-xs px-2 sm:px-3 py-1.5 flex items-center gap-1 whitespace-nowrap flex-shrink-0"><CheckCircle className="w-3 h-3 flex-shrink-0" /> <span className="hidden sm:inline">Verified</span></span>;
    }
    if (status === 'pending') {
      return <span className="badge badge-warning text-xs px-2 sm:px-3 py-1.5 flex items-center gap-1 whitespace-nowrap flex-shrink-0"><Clock className="w-3 h-3 flex-shrink-0" /> <span className="hidden sm:inline">Pending</span></span>;
    }
    if (status === 'rejected') {
      return <span className="badge badge-danger text-xs px-2 sm:px-3 py-1.5 flex items-center gap-1 whitespace-nowrap flex-shrink-0"><XCircle className="w-3 h-3 flex-shrink-0" /> <span className="hidden sm:inline">Rejected</span></span>;
    }
    return <span className="badge badge-gray text-xs px-2 sm:px-3 py-1.5 whitespace-nowrap flex-shrink-0">Not Submitted</span>;
  };

  const verificationStatus = lesson?.verification?.status || 'not_submitted';
  const isVerified = verificationStatus === 'approved';
  const canSubmitForVerification = verificationStatus === 'not_submitted' || verificationStatus === 'rejected';
  const canPublish = isVerified && formData.status === 'draft';
  const canUnpublish = isVerified && formData.status === 'published';

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-white">Edit Lesson</h1>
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
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="w-full sm:w-auto min-w-0 flex-1">
            <button onClick={() => navigate(-1)} className="btn-ghost btn-sm mb-3 group flex-shrink-0">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
            </button>
            <p className="text-sm sm:text-base text-slate-600 truncate">{lesson?.title}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto flex-shrink-0">
            <a href={`/lessons/${lesson?.slug}`} target="_blank" rel="noopener" className="btn-ghost btn-sm group flex-shrink-0">
              <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" /> <span className="hidden sm:inline">Preview</span>
            </a>
            {getVerificationBadge()}
            <span className={`badge ${formData.status === 'published' ? 'badge-success' : 'badge-warning'} px-3 sm:px-4 py-2 flex-shrink-0 whitespace-nowrap`}>
              {formData.status}
            </span>
          </div>
        </div>

        {verificationStatus === 'rejected' && lesson?.verification?.rejectionReason && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
            <h3 className="font-bold text-red-900 mb-2 flex items-center gap-2 text-sm sm:text-base">
              <XCircle className="w-5 h-5 flex-shrink-0" />
              <span>Verification Rejected</span>
            </h3>
            <p className="text-red-700 text-sm">{lesson.verification.rejectionReason}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
            <h2 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="truncate">Basic Information</span>
            </h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Description *</label>
              <textarea name="description" value={formData.description} onChange={handleChange} className="input w-full resize-none" rows={4} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Content</label>
              <textarea name="content" value={formData.content} onChange={handleChange} className="input w-full resize-none" rows={6} placeholder="Full lesson content (supports markdown)" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Subject *</label>
                <select name="subject" value={formData.subject} onChange={handleChange} className="input w-full" required>
                  <option value="">Select subject</option>
                  {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Difficulty</label>
                <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="input w-full">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Tags (comma separated)</label>
              <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="input w-full" placeholder="algebra, equations, solving" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
            <h2 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="truncate">Media</span>
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">YouTube Video URL</label>
              <input
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                className="input w-full"
                placeholder="https://www.youtube.com/watch?v=..."
              />
              <p className="text-xs text-slate-500 mt-1">Paste a YouTube video link</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Thumbnail</label>
              {lesson?.thumbnail?.url ? (
                <div className="relative group mb-3">
                  <img src={lesson.thumbnail.url} alt="Thumbnail" className="w-full h-40 sm:h-48 object-cover rounded-2xl shadow-lg group-hover:scale-105 transition-transform duration-300" />
                  <p className="text-xs text-slate-500 mt-2 font-semibold">Upload new image to replace</p>
                </div>
              ) : <p className="text-sm text-slate-500 font-semibold mb-3">No thumbnail uploaded</p>}
              {uploadProgress.thumbnail ? (
                <div className="p-3 bg-indigo-50 rounded-xl">
                  <UploadProgress progress={uploadProgress.thumbnail.progress} fileName={uploadProgress.thumbnail.fileName} />
                </div>
              ) : (
                <UploadBox label="Upload Thumbnail" accept="image/*" loading={uploading.thumbnail} onUpload={(file) => handleFileUpload('thumbnail', file)} />
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
            <h2 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="truncate">Resources & Attachments</span>
            </h2>
            
            {(uploadProgress.resource_document || uploadProgress.resource_image || uploadProgress.resource_audio) && (
              <div className="p-4 bg-indigo-50 rounded-xl space-y-3 mb-4">
                {uploadProgress.resource_document && (
                  <UploadProgress progress={uploadProgress.resource_document.progress} fileName={uploadProgress.resource_document.fileName} />
                )}
                {uploadProgress.resource_image && (
                  <UploadProgress progress={uploadProgress.resource_image.progress} fileName={uploadProgress.resource_image.fileName} />
                )}
                {uploadProgress.resource_audio && (
                  <UploadProgress progress={uploadProgress.resource_audio.progress} fileName={uploadProgress.resource_audio.fileName} />
                )}
              </div>
            )}
            
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <UploadBox 
                label="Document" 
                icon={FileText} 
                accept=".pdf,.docx,.txt" 
                loading={uploading.document} 
                small 
                onUpload={(file) => handleResourceUpload(file, 'document')} 
              />
              <UploadBox 
                label="Image" 
                icon={ImageIcon} 
                accept="image/*" 
                loading={uploading.image} 
                small 
                onUpload={(file) => handleResourceUpload(file, 'image')} 
              />
              <UploadBox 
                label="Audio" 
                icon={Music} 
                accept="audio/*" 
                loading={uploading.audio} 
                small 
                onUpload={(file) => handleResourceUpload(file, 'audio')} 
              />
            </div>
            
            {resources.length > 0 && (
              <div className="space-y-2 mt-4">
                {resources.map((r) => (
                  <div key={r._id} className="flex items-center gap-2 sm:gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                    <FileText className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    <span className="flex-1 text-sm font-semibold text-slate-900 truncate">{r.title}</span>
                    <span className="badge badge-gray text-xs flex-shrink-0">{r.type}</span>
                    <button type="button" onClick={() => removeResource(r._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-all flex-shrink-0">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
            <QuestionBuilder
              questions={questions}
              onAdd={handleAddQuestion}
              onUpdate={handleUpdateQuestion}
              onRemove={handleRemoveQuestion}
            />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <span className="truncate">Examples & Exercises</span>
              </h2>
              <button type="button" onClick={addExample} className="btn-secondary btn-sm flex-shrink-0 whitespace-nowrap">
                <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add</span>
              </button>
            </div>
            {examples.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8 font-semibold">No examples yet. Click "Add" to create one.</p>
            ) : (
              <div className="space-y-4">
                {examples.map((ex, i) => (
                  <div key={ex._id || i} className="p-4 bg-slate-50 rounded-xl space-y-3 border-2 border-slate-200 hover:border-indigo-200 transition-colors">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-slate-700 text-sm sm:text-base truncate">Example {i + 1}</span>
                      <button type="button" onClick={() => removeExample(i, ex._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-all flex-shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input type="text" value={ex.title || ''} onChange={(e) => updateExample(i, 'title', e.target.value)} className="input w-full" placeholder="Example title" />
                    <textarea value={ex.content || ''} onChange={(e) => updateExample(i, 'content', e.target.value)} className="input w-full resize-none" rows={3} placeholder="Explanation or solution..." />
                    <textarea value={ex.svgIllustration || ''} onChange={(e) => updateExample(i, 'svgIllustration', e.target.value)} className="input w-full font-mono text-sm resize-none" rows={2} placeholder="SVG illustration code (optional)" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-4">
            <button type="button" onClick={deleteLesson} className="btn-ghost text-red-600 hover:bg-red-50 group order-2 sm:order-1">
              <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" /> Delete
            </button>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 order-1 sm:order-2">
              {canSubmitForVerification && (
                <button type="button" onClick={submitForVerification} className="btn bg-gradient-to-r from-blue-600 to-indigo-600 text-white whitespace-nowrap">
                  Submit for Verification
                </button>
              )}
              {canPublish && (
                <button type="button" onClick={() => updateStatus('published')} className="btn bg-gradient-to-r from-green-600 to-emerald-600 text-white whitespace-nowrap">
                  Publish Lesson
                </button>
              )}
              {canUnpublish && (
                <button type="button" onClick={() => updateStatus('draft')} className="btn-secondary whitespace-nowrap">
                  Unpublish
                </button>
              )}
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function UploadBox({ label, accept, loading, onUpload, icon: Icon = FileText, small = false }) {
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
    e.target.value = '';
  };
  return (
    <label className={`flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/50 transition-all duration-300 group ${small ? 'h-20 sm:h-24' : 'h-28 sm:h-32'}`}>
      <input type="file" accept={accept} onChange={handleChange} className="hidden" disabled={loading} />
      {loading ? <LoadingSpinner size="sm" /> : (
        <>
          <Icon className={`text-slate-400 group-hover:text-indigo-600 mb-1 sm:mb-2 transition-colors flex-shrink-0 ${small ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-5 h-5 sm:w-6 sm:h-6'}`} />
          <span className={`text-slate-600 group-hover:text-indigo-600 font-semibold transition-colors text-center px-2 ${small ? 'text-xs' : 'text-xs sm:text-sm'}`}>{label}</span>
        </>
      )}
    </label>
  );
}