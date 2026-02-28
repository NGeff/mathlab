import { Link } from 'react-router-dom';

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div className={`${hover ? 'card-hover' : 'card'} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardLink({ to, children, className = '', ...props }) {
  return (
    <Link to={to} className={`card-hover block ${className}`} {...props}>
      {children}
    </Link>
  );
}