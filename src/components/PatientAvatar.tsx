import React from 'react';

interface PatientAvatarProps {
  name: string;
  bgClass?: string;
  textClass?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ringClass?: string;
}

export const PatientAvatar: React.FC<PatientAvatarProps> = ({
  name,
  bgClass = 'bg-sky-100',
  textClass = 'text-sky-700',
  size = 'md',
  ringClass = '',
}) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-14 h-14 text-base',
    lg: 'w-20 h-20 text-xl',
    xl: 'w-24 h-24 text-2xl',
  };

  return (
    <div
      className={`${sizeMap[size]} ${bgClass} ${textClass} ${ringClass} rounded-full flex items-center justify-center font-bold shrink-0 select-none shadow-inner`}
    >
      {initials}
    </div>
  );
};
