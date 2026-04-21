import type { Href } from 'expo-router';
import { Link } from 'expo-router';
import { Text, View } from 'react-native';

interface AuthFooterLinkProps {
  prompt: string;
  label: string;
  href: Href<string>;
}

export function AuthFooterLink({ prompt, label, href }: AuthFooterLinkProps) {
  return (
    <View className="flex-row justify-center gap-1">
      <Text className="text-ink-3 text-sm">{prompt}</Text>
      <Link href={href}>
        <Text className="font-medium text-accent text-sm">{label}</Text>
      </Link>
    </View>
  );
}
