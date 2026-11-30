import { Ionicons } from "@expo/vector-icons";
import { Button, Text, XStack } from "tamagui";

interface WaiterHeaderProps {
  onSettings?: () => void;
  onSwitchEmployee: () => void;
}

export function WaiterHeader({
  onSettings,
  onSwitchEmployee,
}: WaiterHeaderProps) {
  return (
    <XStack alignItems="center" justifyContent="space-between" paddingHorizontal="$1" paddingVertical="$2">
      <Text fontSize="$7" fontWeight="800">PDV Mini</Text>
      <XStack alignItems="center" gap="$1">
        {onSettings ? (
          <Button
            size="$3"
            circular
            chromeless
            accessibilityLabel="Configurações"
            onPress={onSettings}
          >
            <Ionicons name="settings-outline" size={24} />
          </Button>
        ) : null}
        <Button
          size="$3"
          circular
          chromeless
          accessibilityLabel="Trocar funcionário"
          onPress={onSwitchEmployee}
        >
          <Ionicons name="exit-outline" size={24} />
        </Button>
      </XStack>
    </XStack>
  );
}
