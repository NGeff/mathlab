import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, BookOpen, Eye, Heart, Filter, SlidersHorizontal } from 'lucide-react';
import { subjectService } from '../services/api';
import LessonCard from '../components/lessons/LessonCard';

export default function SubjectLessons() {
  const { slug } = useParams();
  const [subject, setSubject] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ difficulty: '', sort: 'newest' });
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await subjectService.getLessons(slug, { ...filters, page: pagination.page });
        setSubject(res.data.subject);
        setLessons(res.data.data);
        setPagination(res.data.pagination);
      } catch (err) {
        console.error('Failed to fetch:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, filters, pagination.page]);

  if (loading && !subject) {
    return (
      <div className="page-container">
        <div className="animate-pulse space-y-8">
          <div className="h-6 bg-slate-200 rounded w-32 mb-6" />
          <div className="card p-8">
            <div className="h-8 bg-slate-200 rounded w-1/3 mb-3" />
            <div className="h-4 bg-slate-200 rounded w-2/3 mb-6" />
            <div className="flex gap-2">
              <div className="h-8 bg-slate-200 rounded w-24" />
              <div className="h-8 bg-slate-200 rounded w-24" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Link to="/subjects" className="inline-flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors mb-8 font-semibold group">
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Back to Subjects
      </Link>

      {subject && (
        <div className="relative overflow-hidden card p-8 md:p-10 mb-10 animate-slide-up">
          <div 
            className="absolute top-0 left-0 right-0 h-2"
            style={{ backgroundColor: subject.color }}
          />
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl -z-10" />
          
          <div className="flex flex-col gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">{subject.name}</h1>
              <p className="text-lg text-slate-600 leading-relaxed">{subject.description}</p>
            </div>
            
            {subject.topics?.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Topics Covered
                </h3>
                <div className="flex flex-wrap gap-2">
                  {subject.topics.map((topic) => (
                    <span
                      key={topic._id || topic.name}
                      className="px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
                      style={{ 
                        backgroundColor: `${subject.color}15`, 
                        color: subject.color,
                        border: `2px solid ${subject.color}30`
                      }}
                    >
                      {topic.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card p-6 mb-8 animate-fade-in">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-slate-600 font-semibold">
            <Filter className="w-5 h-5" />
            <span>Filters:</span>
          </div>
          
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="input w-auto min-w-[140px]"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          
          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="input w-auto min-w-[140px]"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="title">A-Z</option>
          </select>

          <div className="ml-auto text-sm font-medium text-slate-600">
            {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} found
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="aspect-video bg-slate-200" />
              <div className="p-6">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-slate-200 rounded w-full mb-2" />
                <div className="h-3 bg-slate-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : lessons.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No lessons yet</h3>
          <p className="text-slate-600 mb-6">Be the first teacher to create a lesson for this subject!</p>
          <Link to="/subjects" className="btn-primary">
            Explore Other Subjects
          </Link>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons.map((lesson, index) => (
              <LessonCard key={lesson._id} lesson={lesson} index={index} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPagination({ ...pagination, page: i + 1 })}
                  className={`w-12 h-12 rounded-xl font-bold transition-all ${
                    pagination.page === i + 1
                      ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border-2 border-slate-200'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}