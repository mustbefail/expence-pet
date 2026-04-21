import { ActivityIndicator, Pressable, Text } from 'react-native';

interface ButtonProps {
  onPress: () => void;
  label: string;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'danger';
  className?: string;
}

const VARIANT_CLASS = {
  primary: 'bg-accent',
  danger: 'bg-danger',
} as const;

export function Button({
  onPress,
  label,
  loading,
  disabled,
  variant = 'primary',
  className = '',
}: ButtonProps) {
  return (
    <Pressable
      className={`items-center rounded-ep-md py-3 ${VARIANT_CLASS[variant]} ${className}`}
      style={({ pressed }) => ({ opacity: pressed || disabled ? 0.85 : 1 })}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text className="font-semibold text-base text-white">{label}</Text>
      )}
    </Pressable>
  );
}
