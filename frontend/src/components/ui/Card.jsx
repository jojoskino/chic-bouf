import { cn } from '../../lib/utils';

export default function Card({ children, className, onClick, ...props }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      className={cn(
        'bg-white rounded-xl shadow-sm border border-gray-100 p-4',
        onClick && 'cursor-pointer hover:shadow-md transition-shadow text-left w-full',
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </Tag>
  );
}
