import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, ChevronRight, Filter, Grid3x3, List } from 'lucide-react';
import { subjectService } from '../services/api';

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subjectsRes, categoriesRes] = await Promise.all([
          subjectService.getAll(),
          subjectService.getCategories(),
        ]);
        setSubjects(subjectsRes.data.data);
        setCategories(categoriesRes.data.data);
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = subjects.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || s.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page-container">
      <div className="mb-12">
        <h1 className="section-title animate-slide-up">Explore Mathematics</h1>
        <p className="section-subtitle animate-fade-in">Choose from our comprehensive curriculum</p>
      </div>

      <div className="card p-6 mb-8 animate-slide-up">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-12 w-full"
            />
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input pl-12 pr-8 w-full lg:w-56"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name} ({cat.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden sm:flex gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-6 bg-slate-200 rounded w-3/4 mb-3" />
              <div className="h-4 bg-slate-200 rounded w-full mb-2" />
              <div className="h-4 bg-slate-200 rounded w-5/6 mb-4" />
              <div className="flex gap-4">
                <div className="h-4 bg-slate-200 rounded w-24" />
                <div className="h-4 bg-slate-200 rounded w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No subjects found</h3>
          <p className="text-slate-600 mb-6">Try adjusting your search or filter criteria</p>
          <button 
            onClick={() => { setSearch(''); setSelectedCategory(''); }}
            className="btn-primary"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {filtered.map((subject, index) => (
            <Link 
              key={subject._id} 
              to={`/subjects/${subject.slug}`} 
              className="card-hover p-6 group relative overflow-hidden"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Barra colorida no topo */}
              <div 
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: subject.color }}
              />
              
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="font-bold text-xl text-slate-900 group-hover:text-indigo-600 transition-colors flex-1">
                  {subject.name}
                </h3>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
              </div>
              
              <p className="text-sm text-slate-600 line-clamp-2 mb-5 leading-relaxed">
                {subject.description}
              </p>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 text-slate-500 font-medium">
                  <BookOpen className="w-4 h-4" />
                  <span>{subject.lessonCount || 0} lessons</span>
                </div>
                
                <div className="flex items-center gap-2 text-slate-500 font-medium">
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <span>{subject.topics?.length || 0} topics</span>
                </div>
              </div>

              {/* Badge de categoria (opcional) */}
              {subject.category && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                    {subject.category}
                  </span>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}