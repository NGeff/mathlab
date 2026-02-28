export function Avatar({ name, src, size = 'md', className = '' }) {
  const sizes = { 
    sm: 'w-10 h-10 text-sm', 
    md: 'w-12 h-12 text-base', 
    lg: 'w-16 h-16 text-lg', 
    xl: 'w-24 h-24 text-2xl' 
  };
  
  if (src) {
    return (
      <div className={`${sizes[size]} rounded-full overflow-hidden ring-2 ring-white shadow-lg ${className}`}>
        <img src={src} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }
  
  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white ${className}`}>
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}