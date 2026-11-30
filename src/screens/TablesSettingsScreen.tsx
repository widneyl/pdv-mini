import { useMemo, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Card, Spinner, Text, XStack, YStack } from "tamagui";
import { useTables } from "@/contexts/TablesContext";
import type { RestaurantTableResponse } from "@/model/restaurantTable";
import type { PosStackParamList } from "@/navigation/types";
import { restaurantTableService } from "@/services/restaurantTableService";
import { getTableState, TABLE_STATE_LABEL } from "@/utils/tableState";

type Props = NativeStackScreenProps<PosStackParamList, "TablesSettings">;

export function TablesSettingsScreen({ navigation }: Props) {
  const { tables, loading, error, refresh } = useTables();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...tables].sort((a, b) => a.number - b.number),
    [tables],
  );

  const confirmDelete = (table: RestaurantTableResponse) => {
    const isOccupied = Boolean(table.order);

    Alert.alert(
      isOccupied ? "Excluir mesa ocupada" : "Excluir mesa",
      isOccupied
        ? `A Mesa ${table.number} possui um pedido aberto. Se excluir, o pedido ficará sem mesa.`
        : `Deseja excluir a Mesa ${table.number}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            setDeletingId(table.id);
            try {
              await restaurantTableService.delete(table.id);
              await refresh();
            } catch {
              Alert.alert("Erro", "Não foi possível excluir a mesa.");
            } finally {
              setDeletingId(null);
            }
          },
        },
      ],
    );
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
          <Button onPress={refresh}>
            <Text fontSize="$4">Tentar novamente</Text>
          </Button>
        </YStack>
      );
    }

    if (sorted.length === 0) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Ionicons name="grid-outline" size={40} />
          <Text color="$color10" fontSize="$4">
            Nenhuma mesa cadastrada
          </Text>
          <Button
            backgroundColor="$blue10"
            color="white"
            onPress={() => navigation.navigate("TableForm", {})}
          >
            <Text color="white" fontWeight="700">
              Criar primeira mesa
            </Text>
          </Button>
        </YStack>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <YStack gap="$2">
          {sorted.map((table) => {
            const state = getTableState(table.order);

            return (
              <Card
                key={table.id}
                padding="$3"
                borderRadius="$5"
                backgroundColor="$gray1"
                borderWidth={1}
                borderColor="$borderColor"
              >
                <XStack alignItems="center" justifyContent="space-between" gap="$3">
                  <YStack flex={1} gap="$1">
                    <Text fontSize="$4" fontWeight="800">
                      Mesa {table.number}
                    </Text>
                    <XStack alignItems="center" gap="$2">
                      <YStack
                        width={8}
                        height={8}
                        borderRadius={4}
                        backgroundColor={
                          state === "occupied"
                            ? "$green9"
                            : state === "closed"
                              ? "$red9"
                              : "$gray8"
                        }
                      />
                      <Text fontSize="$3" color="$color10">
                        {TABLE_STATE_LABEL[state]}
                      </Text>
                    </XStack>
                  </YStack>

                  <XStack alignItems="center" gap="$1">
                    <Button
                      size="$3"
                      circular
                      chromeless
                      accessibilityLabel={`Renomear Mesa ${table.number}`}
                      onPress={() =>
                        navigation.navigate("TableForm", { id: table.id })
                      }
                    >
                      <Ionicons name="pencil-outline" size={20} />
                    </Button>
                    <Button
                      size="$3"
                      circular
                      chromeless
                      accessibilityLabel={`Excluir Mesa ${table.number}`}
                      disabled={deletingId === table.id}
                      opacity={deletingId === table.id ? 0.5 : 1}
                      onPress={() => confirmDelete(table)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#d33" />
                    </Button>
                  </XStack>
                </XStack>
              </Card>
            );
          })}
        </YStack>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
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
              Mesas
            </Text>
            <Text fontSize="$3" color="$color10">
              {sorted.length} mesas cadastradas
            </Text>
          </YStack>
          {!loading && !error && sorted.length > 0 ? (
            <Button
              size="$3"
              circular
              chromeless
              accessibilityLabel="Criar mesa"
              onPress={() => navigation.navigate("TableForm", {})}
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
