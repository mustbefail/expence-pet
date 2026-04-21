import { KeyboardAvoidingView, Platform, ScrollView, type ScrollViewProps } from 'react-native';

interface KeyboardScrollViewProps extends ScrollViewProps {
  children: React.ReactNode;
}

export function KeyboardScrollView({ children, ...props }: KeyboardScrollViewProps) {
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-page"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" {...props}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
