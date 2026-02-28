import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService, uploadService } from '../services/api';
import { Mail, Lock, User, Eye, EyeOff, GraduationCap, BookOpen, AlertCircle, Phone, MapPin, Upload, X } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    role: 'student',
    bio: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };


const handleDocumentUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.size > 10 * 1024 * 1024) {
    setErrors({ ...errors, documents: 'File must be less than 10MB' });
    return;
  }

  setUploading(true);
  const uploadFormData = new FormData();
  uploadFormData.append('file', file);

  try {
    const res = await uploadService.document(uploadFormData);
    setDocuments([...documents, {
      type: 'certificate',
      name: file.name,
      url: res.data.data.url,
      publicId: res.data.data.publicId,
    }]);
    setErrors({ ...errors, documents: null });
    toast.success('Document uploaded!');
  } catch (err) {
    console.error('Upload failed:', err);
    setErrors({ ...errors, documents: err.response?.data?.message || 'Upload failed. Please try again.' });
    toast.error(err.response?.data?.message || 'Upload failed');
  } finally {
    setUploading(false);
  }
};

  const removeDocument = async (index) => {
    const doc = documents[index];
    try {
      if (doc.publicId) {
        await uploadService.delete(doc.publicId, 'raw');
      }
      setDocuments(documents.filter((_, i) => i !== index));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one number';
    } else if (!/[a-zA-Z]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one letter';
    }

    if (formData.role === 'teacher') {
      if (!formData.bio.trim()) {
        newErrors.bio = 'Bio is required for teachers';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      const data = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      if (formData.role === 'teacher') {
        data.phone = formData.phone || undefined;
        data.location = formData.location || undefined;
        data.credentials = formData.bio;
        
        if (documents.length > 0) {
          data.verification = {
            documents,
          };
        }
      }

      const response = await authService.register(data);
      
      if (response.data.pendingVerification) {
        navigate('/verify-email', { state: { email: response.data.email } });
      }
    } catch (error) {
      if (error.response?.data?.pendingVerification) {
        navigate('/verify-email', { state: { email: error.response.data.email } });
        return;
      }
      
      if (error.response?.data?.errors) {
        const backendErrors = {};
        error.response.data.errors.forEach((err) => {
          backendErrors[err.field] = err.message;
        });
        setErrors(backendErrors);
      } else if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      }
    } finally {
      setLoading(false);
    }
  };

  const InputError = ({ message }) => (
    message ? (
      <p className="flex items-center gap-2 text-sm text-red-600 mt-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        {message}
      </p>
    ) : null
  );

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8 animate-fade-in">
          <Link to="/" className="inline-flex items-center gap-3 mb-8 group">
            <span className="font-bold text-3xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              MathLab
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Join MathLab</h1>
          <p className="text-slate-600">Start your mathematics journey today</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6 shadow-xl animate-slide-up">
          {errors.general && (
            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-start gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span className="text-sm font-medium">{errors.general}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'student' })}
              className={`relative p-6 rounded-2xl border-2 transition-all duration-300 ${
                formData.role === 'student'
                  ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-lg'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 mx-auto transition-all duration-300 ${
                formData.role === 'student' 
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg' 
                  : 'bg-slate-100'
              }`}>
                <BookOpen className={`w-6 h-6 ${formData.role === 'student' ? 'text-white' : 'text-slate-400'}`} />
              </div>
              <span className={`text-sm font-bold ${formData.role === 'student' ? 'text-indigo-600' : 'text-slate-600'}`}>
                Student
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'teacher' })}
              className={`relative p-6 rounded-2xl border-2 transition-all duration-300 ${
                formData.role === 'teacher'
                  ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-lg'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 mx-auto transition-all duration-300 ${
                formData.role === 'teacher' 
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg' 
                  : 'bg-slate-100'
              }`}>
                <GraduationCap className={`w-6 h-6 ${formData.role === 'teacher' ? 'text-white' : 'text-slate-400'}`} />
              </div>
              <span className={`text-sm font-bold ${formData.role === 'teacher' ? 'text-indigo-600' : 'text-slate-600'}`}>
                Teacher
              </span>
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`input pl-12 ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="John Doe"
                />
              </div>
              <InputError message={errors.name} />
            </div>

            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`input pl-12 ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="you@example.com"
                />
              </div>
              <InputError message={errors.email} />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`input pl-12 pr-12 ${errors.password ? 'border-red-500' : ''}`}
                placeholder="Min. 8 characters with numbers"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <InputError message={errors.password} />
          </div>

          {formData.role === 'teacher' && (
            <>
              <div className="pt-6 border-t-2 border-slate-100">
                <h3 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-600" />
                  Teacher Information
                </h3>
                
                <div className="mb-4">
                  <label className="label">Bio / About You *</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    className={`input ${errors.bio ? 'border-red-500' : ''}`}
                    rows={4}
                    placeholder="Tell us about your teaching background, experience, and qualifications..."
                  />
                  <InputError message={errors.bio} />
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="input pl-12"
                        placeholder="+1234567890"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="input pl-12"
                        placeholder="City, Country"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">Upload Documents (Optional)</label>
                  <p className="text-sm text-slate-600 mb-3">
                    Upload certificates, diplomas, or other relevant documents
                  </p>
                  <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-indigo-400 transition-colors">
                    <label className="btn-secondary cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploading ? 'Uploading...' : 'Upload Document'}
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleDocumentUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                    
                    {documents.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {documents.map((doc, i) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200">
                            <span className="text-sm truncate flex-1 font-medium text-slate-700">{doc.name}</span>
                            <button
                              type="button"
                              onClick={() => removeDocument(i)}
                              className="text-red-600 hover:text-red-700 ml-2"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <InputError message={errors.documents} />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn-primary w-full btn-lg" disabled={loading || uploading}>
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating account...
              </div>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-slate-600 animate-fade-in">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}