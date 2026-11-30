import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Input, Spinner, Text, XStack, YStack } from "tamagui";
import { useTables } from "@/contexts/TablesContext";
import type { PosStackParamList } from "@/navigation/types";
import { restaurantTableService } from "@/services/restaurantTableService";

type Props = NativeStackScreenProps<PosStackParamList, "TableForm">;

export function TableFormScreen({ navigation, route }: Props) {
  const id = route.params?.id;
  const isEditing = Boolean(id);
  const { tables, refresh } = useTables();

  const suggestedNumber = tables.length
    ? Math.max(...tables.map((table) => table.number)) + 1
    : 1;

  const [number, setNumber] = useState(String(suggestedNumber));
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let active = true;

    (async () => {
      try {
        const table = await restaurantTableService.getById(id);
        if (!active) return;
        setNumber(String(table.number));
      } catch {
        if (active) setLoadError("Não foi possível carregar a mesa.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const handleSave = async () => {
    if (saving) return;

    const trimmed = number.trim();
    const value = /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;

    if (!Number.isInteger(value) || value < 1) {
      setFieldError("Informe um número inteiro maior ou igual a 1.");
      return;
    }

    setFieldError(null);
    setSaveError(null);
    setSaving(true);

    try {
      if (isEditing && id) {
        await restaurantTableService.update(id, { number: value });
      } else {
        await restaurantTableService.create(value);
      }
      await refresh();
      navigation.goBack();
    } catch {
      setSaveError("Não foi possível salvar a mesa. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const renderBody = () => {
    if (loading) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center">
          <Spinner size="large" />
        </YStack>
      );
    }

    if (loadError) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Text color="$red10" fontSize="$3">
            {loadError}
          </Text>
          <Button onPress={() => navigation.goBack()}>
            <Text fontSize="$4">Voltar</Text>
          </Button>
        </YStack>
      );
    }

    return (
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <YStack gap="$4">
          <YStack gap="$2">
            <Text fontSize="$3" fontWeight="700">
              Número da mesa
            </Text>
            <Input
              value={number}
              onChangeText={setNumber}
              placeholder="Ex.: 1"
              keyboardType="number-pad"
              borderColor={fieldError ? "$red10" : "$borderColor"}
            />
            {fieldError ? (
              <Text color="$red10" fontSize="$2">
                {fieldError}
              </Text>
            ) : null}
          </YStack>

          {saveError ? (
            <Text color="$red10" fontSize="$3">
              {saveError}
            </Text>
          ) : null}

          <Button
            size="$4"
            height={52}
            backgroundColor="$blue10"
            color="white"
            borderRadius="$4"
            disabled={saving}
            opacity={saving ? 0.6 : 1}
            onPress={handleSave}
          >
            <Text color="white" fontSize="$4" fontWeight="700">
              {saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar mesa"}
            </Text>
          </Button>
        </YStack>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <YStack flex={1} backgroundColor="$background" padding="$3" gap="$3">
          <XStack
            alignItems="center"
            paddingHorizontal="$1"
            paddingVertical="$2"
            gap="$3"
          >
            <Button
              size="$3"
              circular
              chromeless
              accessibilityLabel="Voltar"
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} />
            </Button>
            <YStack flex={1}>
              <Text fontSize="$7" fontWeight="800">
                {isEditing ? "Renomear mesa" : "Nova mesa"}
              </Text>
              <Text fontSize="$3" color="$color10">
                {isEditing
                  ? "Atualize o número da mesa"
                  : "Cadastre uma mesa no salão"}
              </Text>
            </YStack>
          </XStack>

          {renderBody()}
        </YStack>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
