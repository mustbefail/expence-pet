import { View, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '', style, ...props }: CardProps) {
  return (
    <View
      className={`rounded-ep-lg border border-line bg-card ${className}`}
      style={style}
      {...props}
    >
      {children}
    </View>
  );
}
