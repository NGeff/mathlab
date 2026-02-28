import { Link } from 'react-router-dom';
import { Eye, Heart, BookOpen } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

const difficultyColors = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'danger',
};

export default function LessonCard({ lesson, index = 0 }) {
  const { title, slug, description, thumbnail, teacher, subject, difficulty, views, likeCount } = lesson;

  return (
    <Link 
      to={`/lessons/${slug}`} 
      className="card-hover group block overflow-hidden"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
        {thumbnail?.url ? (
          <img 
            src={thumbnail.url} 
            alt={title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
            <BookOpen className="w-16 h-16 text-indigo-300" />
          </div>
        )}
        
        {subject && (
          <div className="absolute top-3 left-3">
            <span 
              className="px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg backdrop-blur-sm"
              style={{ 
                backgroundColor: `${subject.color}20`, 
                color: subject.color,
                border: `2px solid ${subject.color}40`
              }}
            >
              {subject.name}
            </span>
          </div>
        )}
      </div>
      
      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant={difficultyColors[difficulty]}>
            {difficulty?.charAt(0).toUpperCase() + difficulty?.slice(1)}
          </Badge>
        </div>
        
        <h3 className="font-bold text-lg text-slate-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
          {title}
        </h3>
        
        <p className="text-sm text-slate-600 line-clamp-2 mb-5">
          {description}
        </p>
        
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Avatar name={teacher?.name} src={teacher?.avatar?.url} size="sm" />
            <span className="text-sm font-medium text-slate-700">{teacher?.name}</span>
          </div>
          
          <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1">
              <Eye size={14} /> {views || 0}
            </span>
            <span className="flex items-center gap-1">
              <Heart size={14} /> {likeCount || 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}