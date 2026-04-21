import { forwardRef } from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { COLORS } from './colors';

const INPUT_STYLE = {
  backgroundColor: COLORS.white,
  borderWidth: 1,
  borderColor: COLORS.line,
  borderRadius: 8,
  paddingHorizontal: 16,
  paddingVertical: 14,
  fontSize: 14,
  color: COLORS.ink,
} as const;

export const StyledTextInput = forwardRef<TextInput, TextInputProps>(function StyledTextInput(
  { style, ...props },
  ref,
) {
  return (
    <TextInput
      ref={ref}
      style={[INPUT_STYLE, style]}
      placeholderTextColor={COLORS.placeholder}
      {...props}
    />
  );
});
