export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = { 
    sm: 'w-5 h-5 border-2', 
    md: 'w-10 h-10 border-3', 
    lg: 'w-16 h-16 border-4' 
  };
  
  return (
    <div className={`${sizes[size]} ${className}`}>
      <div className="w-full h-full border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }} />
      </div>
      <p className="text-sm font-medium text-slate-600 animate-pulse">Loading...</p>
    </div>
  );
}

export function UploadProgress({ progress, fileName, size = 'md' }) {
  const isComplete = progress >= 100;
  
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700 truncate flex-1">{fileName}</span>
        <span className={`font-bold ml-2 ${isComplete ? 'text-green-600' : 'text-indigo-600'}`}>
          {Math.round(progress)}%
        </span>
      </div>
      
      <div className="relative w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div 
          className={`absolute top-0 left-0 h-full transition-all duration-300 rounded-full ${
            isComplete 
              ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
              : 'bg-gradient-to-r from-indigo-500 to-purple-500'
          }`}
          style={{ width: `${progress}%` }}
        >
          <div className="absolute inset-0 bg-white/30 animate-pulse" />
        </div>
      </div>
      
      {isComplete && (
        <p className="text-xs text-green-600 font-semibold animate-fade-in">Upload complete!</p>
      )}
    </div>
  );
}