import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { subjectService, lessonService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAuthenticated, isTeacher, isVerifiedTeacher } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subjectsRes, lessonsRes] = await Promise.all([
          subjectService.getAll({ featured: true }),
          lessonService.getAll({ limit: 6, sort: 'popular' }),
        ]);
        setSubjects(subjectsRes.data.data.slice(0, 4));
        setLessons(lessonsRes.data.data.slice(0, 3));
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="mb-20">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
          Learn math from real teachers
        </h1>
        <p className="text-lg text-slate-600 mb-8 max-w-2xl">
          Browse subjects and lessons created by verified educators.
        </p>
        
        <div className="flex gap-3">
          {isAuthenticated ? (
            <>
              <Link to="/subjects" className="btn-primary">
                Browse subjects
              </Link>
              <Link to="/dashboard" className="btn-outline">
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link to="/subjects" className="btn-primary">
                Get started
              </Link>
              <Link to="/register" className="btn-outline">
                Teach on MathLab
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Popular subjects</h2>
          <Link to="/subjects" className="text-indigo-600 hover:text-indigo-700 font-medium">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="border rounded-lg p-5 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-1/2 mb-2" />
                <div className="h-4 bg-slate-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {subjects.map((subject) => (
              <Link 
                key={subject._id} 
                to={`/subjects/${subject.slug}`} 
                className="border rounded-lg p-5 hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <h3 className="font-semibold text-slate-900 mb-1">
                  {subject.name}
                </h3>
                <p className="text-sm text-slate-600 mb-3">
                  {subject.description}
                </p>
                <div className="text-xs text-slate-500">
                  {subject.lessonCount || 0} lessons · {subject.topics?.length || 0} topics
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {lessons.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent lessons</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {lessons.map((lesson) => (
              <Link 
                key={lesson._id} 
                to={`/lessons/${lesson.slug}`} 
                className="group"
              >
                <div className="aspect-video bg-slate-100 rounded-lg mb-3 overflow-hidden">
                  {lesson.thumbnail?.url ? (
                    <img 
                      src={lesson.thumbnail.url} 
                      alt="" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
                  )}
                </div>
                <div className="text-xs text-indigo-600 font-medium mb-1">
                  {lesson.subject?.name}
                </div>
                <h3 className="font-semibold text-slate-900 mb-1 group-hover:text-indigo-600">
                  {lesson.title}
                </h3>
                <p className="text-sm text-slate-600">
                  {lesson.teacher?.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {isVerifiedTeacher && (
        <div className="mt-20 bg-slate-50 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Create a new lesson
          </h2>
          <p className="text-slate-600 mb-6">
            Share your knowledge with students around the world.
          </p>
          <Link to="/lessons/create" className="btn-primary">
            Start creating
          </Link>
        </div>
      )}
    </div>
  );
}