import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Card, Input, Spinner, Text, XStack, YStack } from "tamagui";
import { UserRole } from "@/model/user";
import type { PosStackParamList } from "@/navigation/types";
import { userService } from "@/services/userService";
import { getApiErrorMessage } from "@/utils/apiError";

type Props = NativeStackScreenProps<PosStackParamList, "UserForm">;

type FieldErrors = { name?: string; password?: string };

const ROLE_OPTIONS: { value: UserRole; description: string }[] = [
  { value: UserRole.MANAGER, description: "Acesso total ao sistema" },
  { value: UserRole.WAITER, description: "Apenas mesas e pedidos" },
];

export function UserFormScreen({ navigation, route }: Props) {
  const id = route.params?.id;
  const isEditing = Boolean(id);

  const [name, setName] = useState("");
  const [type, setType] = useState<UserRole>(UserRole.WAITER);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!id) return;

    let active = true;

    (async () => {
      try {
        const user = await userService.getById(id);
        if (!active) return;
        setName(user.name);
        setType(user.type);
      } catch {
        if (active) setLoadError("Não foi possível carregar o funcionário.");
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

    const trimmedName = name.trim();
    const nextErrors: FieldErrors = {};

    if (!trimmedName) nextErrors.name = "Informe o nome do funcionário.";
    if (!isEditing && password.length < 6) {
      nextErrors.password = "A senha deve ter ao menos 6 caracteres.";
    }
    if (isEditing && password.length > 0 && password.length < 6) {
      nextErrors.password = "A senha deve ter ao menos 6 caracteres.";
    }

    setFieldErrors(nextErrors);
    setSaveError(null);

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      if (isEditing && id) {
        await userService.update(id, {
          name: trimmedName,
          type,
          ...(password ? { password } : {}),
        });
      } else {
        await userService.create({ name: trimmedName, type, password });
      }
      navigation.goBack();
    } catch (error) {
      setSaveError(
        getApiErrorMessage(error, "Não foi possível salvar o funcionário."),
      );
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
              Nome
            </Text>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Ex.: Ana Souza"
              borderColor={fieldErrors.name ? "$red10" : "$borderColor"}
              autoCapitalize="words"
            />
            {fieldErrors.name ? (
              <Text color="$red10" fontSize="$2">
                {fieldErrors.name}
              </Text>
            ) : null}
          </YStack>

          <YStack gap="$2">
            <Text fontSize="$3" fontWeight="700">
              Perfil
            </Text>
            <XStack gap="$2">
              {ROLE_OPTIONS.map((option) => {
                const selected = type === option.value;

                return (
                  <Card
                    key={option.value}
                    flex={1}
                    padding="$3"
                    borderRadius="$4"
                    borderWidth={1}
                    borderColor={selected ? "$blue10" : "$borderColor"}
                    backgroundColor={selected ? "$blue3" : "$gray1"}
                    onPress={() => setType(option.value)}
                  >
                    <YStack gap="$1">
                      <Text fontSize="$4" fontWeight="800">
                        {option.value}
                      </Text>
                      <Text fontSize="$2" color="$color10">
                        {option.description}
                      </Text>
                    </YStack>
                  </Card>
                );
              })}
            </XStack>
          </YStack>

          <YStack gap="$2">
            <Text fontSize="$3" fontWeight="700">
              {isEditing ? "Nova senha (opcional)" : "Senha"}
            </Text>
            <XStack alignItems="center">
              <Input
                flex={1}
                value={password}
                onChangeText={setPassword}
                placeholder={isEditing ? "Deixe em branco para manter" : "Mínimo 6 caracteres"}
                secureTextEntry={!showPassword}
                borderColor={fieldErrors.password ? "$red10" : "$borderColor"}
                paddingRight="$10"
              />
              <Button
                position="absolute"
                right="$2"
                size="$3"
                circular
                chromeless
                onPress={() => setShowPassword((value) => !value)}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                />
              </Button>
            </XStack>
            {fieldErrors.password ? (
              <Text color="$red10" fontSize="$2">
                {fieldErrors.password}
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
              {saving
                ? "Salvando..."
                : isEditing
                  ? "Salvar alterações"
                  : "Criar funcionário"}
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
                {isEditing ? "Editar funcionário" : "Novo funcionário"}
              </Text>
              <Text fontSize="$3" color="$color10">
                {isEditing
                  ? "Atualize os dados do funcionário"
                  : "Cadastre um funcionário no restaurante"}
              </Text>
            </YStack>
          </XStack>

          {renderBody()}
        </YStack>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
