import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import * as Icons from 'lucide-react';

export default function SubjectCard({ subject }) {
  const { name, slug, description, icon, color, lessonCount, topics } = subject;
  
  const iconName = icon?.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('') || 'Calculator';
  const IconComponent = Icons[iconName] || Icons.Calculator;

  return (
    <Link to={`/subjects/${slug}`} className="card-hover group block p-6">
      <div className="flex items-start gap-5">
        <div 
          className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300"
          style={{ background: `linear-gradient(135deg, ${color}20, ${color}40)` }}
        >
          <IconComponent size={32} style={{ color }} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
              {name}
            </h3>
            <ChevronRight size={20} className="text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0" />
          </div>
          
          <p className="text-sm text-slate-600 line-clamp-2 mb-4">
            {description}
          </p>
          
          <div className="flex items-center gap-6 text-sm">
            <span className="flex items-center gap-2 text-slate-500 font-medium">
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-slate-600" />
              </div>
              <span>{lessonCount || 0} lessons</span>
            </span>
            
            {topics?.length > 0 && (
              <span className="flex items-center gap-2 text-slate-500 font-medium">
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span>{topics.length} topics</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}