import React, { ElementType } from 'react';

interface GameIconProps {
  icon: ElementType | string;
  size?: number;
  className?: string;
}

export const GameIcon: React.FC<GameIconProps> = ({ icon, size = 24, className = '' }) => {
  if (typeof icon === 'string') {
    return (
      <img 
        src={icon} 
        alt="icon" 
        className={`object-contain select-none ${className}`}
        style={{ width: size, height: size }} 
      />
    );
  }
  
  const IconComponent = icon;
  return <IconComponent size={size} className={className} />;
};
