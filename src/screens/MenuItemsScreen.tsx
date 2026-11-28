import { useCallback, useMemo, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Card, Input, Spinner, Text, XStack, YStack } from "tamagui";
import type { MenuItem } from "@/model/menuItem";
import type { PosStackParamList } from "@/navigation/types";
import { menuItemService } from "@/services/menuItem.service";
import { formatCurrency } from "@/utils/formatCurrency";

type Props = NativeStackScreenProps<PosStackParamList, "MenuItems">;

export function MenuItemsScreen({ navigation }: Props) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const value = search.toLowerCase().trim();
    if (!value) return items;
    return items.filter((item) => item.title.toLowerCase().includes(value));
  }, [items, search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await menuItemService.list());
    } catch {
      setError("Não foi possível carregar o cardápio.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const confirmDelete = (item: MenuItem) => {
    Alert.alert("Excluir item", `Deseja excluir "${item.title}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          setDeletingId(item.id);
          try {
            await menuItemService.remove(item.id);
            setItems((current) =>
              current.filter((entry) => entry.id !== item.id),
            );
          } catch {
            Alert.alert("Erro", "Não foi possível excluir o item.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center">
          <Spinner size="large" />
        </YStack>
      );
    }

    if (error) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Text color="$red10" fontSize="$3">
            {error}
          </Text>
          <Button onPress={load}>
            <Text fontSize="$4">Tentar novamente</Text>
          </Button>
        </YStack>
      );
    }

    if (items.length === 0) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Ionicons name="restaurant-outline" size={40} />
          <Text color="$color10" fontSize="$4">
            Nenhum item no cardápio
          </Text>
          <Button
            backgroundColor="$blue10"
            color="white"
            onPress={() => navigation.navigate("MenuItemForm", {})}
          >
            <Text color="white" fontWeight="700">
              Criar primeiro item
            </Text>
          </Button>
        </YStack>
      );
    }

    return (
      <YStack flex={1} gap="$3">
        <XStack
          alignItems="center"
          backgroundColor="$gray3"
          borderRadius="$5"
          paddingHorizontal="$3"
        >
          <Ionicons name="search" size={20} />
          <Input
            flex={1}
            borderWidth={0}
            backgroundColor="transparent"
            placeholder="Buscar no cardápio..."
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <Button
              size="$2"
              circular
              chromeless
              accessibilityLabel="Limpar busca"
              onPress={() => setSearch("")}
            >
              <Ionicons name="close" size={18} />
            </Button>
          ) : null}
        </XStack>

        {filtered.length === 0 ? (
          <YStack flex={1} alignItems="center" justifyContent="center" gap="$2">
            <Text color="$color10" fontSize="$4">
              Nenhum item encontrado
            </Text>
          </YStack>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <YStack gap="$2">
              {filtered.map((item) => (
                <Card
                  key={item.id}
                  padding="$3"
                  borderRadius="$5"
                  backgroundColor="$gray1"
                  borderWidth={1}
                  borderColor="$borderColor"
                >
                  <XStack alignItems="center" justifyContent="space-between" gap="$3">
                    <YStack flex={1} gap="$1">
                      <Text fontSize="$4" fontWeight="800">
                        {item.title}
                      </Text>
                      <Text fontSize="$4" fontWeight="700">
                        {formatCurrency(item.price)}
                      </Text>
                    </YStack>

                    <XStack alignItems="center" gap="$1">
                      <Button
                        size="$3"
                        circular
                        chromeless
                        onPress={() =>
                          navigation.navigate("MenuItemForm", { id: item.id })
                        }
                      >
                        <Ionicons name="pencil-outline" size={20} />
                      </Button>
                      <Button
                        size="$3"
                        circular
                        chromeless
                        disabled={deletingId === item.id}
                        opacity={deletingId === item.id ? 0.5 : 1}
                        onPress={() => confirmDelete(item)}
                      >
                        <Ionicons name="trash-outline" size={20} color="#d33" />
                      </Button>
                    </XStack>
                  </XStack>
                </Card>
              ))}
            </YStack>
          </ScrollView>
        )}
      </YStack>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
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
              Cardápio
            </Text>
            <Text fontSize="$3" color="$color10">
              Gerencie os itens do cardápio
            </Text>
          </YStack>
          {!loading && !error && items.length > 0 ? (
            <Button
              size="$3"
              circular
              chromeless
              onPress={() => navigation.navigate("MenuItemForm", {})}
            >
              <Ionicons name="add" size={26} />
            </Button>
          ) : null}
        </XStack>

        {renderContent()}
      </YStack>
    </SafeAreaView>
  );
}
