import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Input, Spinner, Text, XStack, YStack } from "tamagui";
import type { PosStackParamList } from "@/navigation/types";
import { menuItemService } from "@/services/menuItem.service";
import { formatPriceForInput, parsePrice } from "@/utils/parsePrice";

type Props = NativeStackScreenProps<PosStackParamList, "MenuItemForm">;

type FieldErrors = { title?: string; price?: string };

export function MenuItemFormScreen({ navigation, route }: Props) {
  const id = route.params?.id;
  const isEditing = Boolean(id);

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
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
        const item = await menuItemService.getById(id);
        if (!active) return;
        setTitle(item.title);
        setPrice(formatPriceForInput(item.price));
      } catch {
        if (active) setLoadError("Não foi possível carregar o item.");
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

    const trimmedTitle = title.trim();
    const priceValue = parsePrice(price);

    const nextErrors: FieldErrors = {};
    if (!trimmedTitle) nextErrors.title = "Informe o título do item.";
    if (priceValue === null) nextErrors.price = "Informe um preço válido.";

    setFieldErrors(nextErrors);
    setSaveError(null);

    if (!trimmedTitle || priceValue === null) return;

    setSaving(true);
    try {
      if (isEditing && id) {
        await menuItemService.update(id, {
          title: trimmedTitle,
          price: priceValue,
        });
      } else {
        await menuItemService.create({ title: trimmedTitle, price: priceValue });
      }
      navigation.goBack();
    } catch {
      setSaveError("Não foi possível salvar o item. Tente novamente.");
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
              Título
            </Text>
            <Input
              value={title}
              onChangeText={setTitle}
              placeholder="Ex.: Hambúrguer artesanal"
              borderColor={fieldErrors.title ? "$red10" : "$borderColor"}
              autoCapitalize="sentences"
            />
            {fieldErrors.title ? (
              <Text color="$red10" fontSize="$2">
                {fieldErrors.title}
              </Text>
            ) : null}
          </YStack>

          <YStack gap="$2">
            <Text fontSize="$3" fontWeight="700">
              Preço
            </Text>
            <Input
              value={price}
              onChangeText={setPrice}
              placeholder="Ex.: 12,50"
              keyboardType="decimal-pad"
              borderColor={fieldErrors.price ? "$red10" : "$borderColor"}
            />
            {fieldErrors.price ? (
              <Text color="$red10" fontSize="$2">
                {fieldErrors.price}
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
              {saving ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar item"}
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
          <XStack alignItems="center" paddingVertical="$1" gap="$3">
            <Button
              size="$3"
              circular
              chromeless
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} />
            </Button>
            <YStack flex={1}>
              <Text fontSize="$7" fontWeight="800">
                {isEditing ? "Editar item" : "Novo item"}
              </Text>
              <Text fontSize="$3" color="$color10">
                {isEditing ? "Atualize os dados do item" : "Cadastre um item no cardápio"}
              </Text>
            </YStack>
          </XStack>

          {renderBody()}
        </YStack>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
