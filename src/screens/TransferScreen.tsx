import { useCallback, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { Button, Card, Spinner, Text, XStack, YStack } from "tamagui";
import { useSession } from "@/contexts/SessionContext";
import { useTables } from "@/contexts/TablesContext";
import type {
  PosStackParamList,
  TableStackParamList,
} from "@/navigation/types";
import { orderService } from "@/services/orderService";
import { getTableState, TABLE_STATE_LABEL } from "@/utils/tableState";

type Props = NativeStackScreenProps<TableStackParamList, "Transfer">;

export function TransferScreen({ navigation, route }: Props) {
  const { id, number, sourceOrderId, itemIds } = route.params;
  const { tables, loading, error, refresh } = useTables();
  const { isManager, loading: sessionLoading } = useSession();
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!sessionLoading && !isManager) {
    return null;
  }

  const destinations = [...tables]
    .filter((table) => table.id !== id)
    .sort((a, b) => a.number - b.number);

  const selectedTable = destinations.find(
    (table) => table.id === selectedTableId,
  );

  const goToTables = () => {
    const parent =
      navigation.getParent<
        NativeStackNavigationProp<PosStackParamList>
      >();
    parent?.popToTop();
  };

  const handleSelect = (tableId: string) => {
    const table = tables.find((entry) => entry.id === tableId);
    if (!table || getTableState(table.order) === "closed") return;
    setSelectedTableId(tableId);
  };

  const handleTransfer = async () => {
    if (!selectedTableId || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await orderService.transferItems({
        sourceOrderId,
        destinationTableId: selectedTableId,
        itemIds,
      });
      await refresh();
      goToTables();
    } catch (error: any) {
      const status = error?.response?.status;

      if (status === 409) {
        Alert.alert(
          "Itens alterados",
          "A mesa foi alterada por outro usuário. Atualize e tente novamente.",
          [{ text: "OK", onPress: () => navigation.goBack() }],
        );
      } else if (status === 403) {
        Alert.alert(
          "Sem permissão",
          "Apenas gerentes podem transferir itens.",
        );
      } else {
        Alert.alert("Erro", "Não foi possível transferir os itens.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderContent = () => {
    if (loading && tables.length === 0) {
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

    if (destinations.length === 0) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Ionicons name="grid-outline" size={40} />
          <Text color="$color10" fontSize="$4">
            Nenhuma mesa disponível para receber itens
          </Text>
        </YStack>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        <YStack gap="$2">
          {destinations.map((table) => {
            const state = getTableState(table.order);
            const disabled = state === "closed";
            const selected = selectedTableId === table.id;

            return (
              <Card
                key={table.id}
                padding="$3"
                borderRadius="$5"
                backgroundColor={selected ? "$blue3" : "$gray1"}
                borderWidth={1}
                borderColor={selected ? "$blue8" : "$borderColor"}
                opacity={disabled ? 0.5 : 1}
                onPress={disabled ? undefined : () => handleSelect(table.id)}
              >
                <XStack
                  alignItems="center"
                  justifyContent="space-between"
                  gap="$3"
                >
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
                        {disabled
                          ? "Fechada — aguardando pagamento"
                          : TABLE_STATE_LABEL[state]}
                      </Text>
                    </XStack>
                  </YStack>

                  {disabled ? (
                    <Ionicons name="lock-closed-outline" size={20} />
                  ) : selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color="#2f6fed"
                    />
                  ) : (
                    <Ionicons name="chevron-forward" size={20} />
                  )}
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
        <XStack alignItems="center" paddingVertical="$1" gap="$3">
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
              Transferir itens
            </Text>
            <Text fontSize="$3" color="$color10">
              Origem: Mesa {number}
            </Text>
          </YStack>
        </XStack>

        {renderContent()}

        <YStack gap="$2" paddingVertical="$2">
          <Text fontSize="$3" color="$color10" textAlign="center">
            {itemIds.length}{" "}
            {itemIds.length === 1 ? "item selecionado" : "itens selecionados"}
            {selectedTable
              ? ` → Mesa ${selectedTable.number}`
              : " — escolha a mesa de destino"}
          </Text>
          <Button
            height={48}
            borderRadius="$4"
            backgroundColor="$blue10"
            color="white"
            disabled={!selectedTableId || isSubmitting}
            onPress={handleTransfer}
          >
            <Ionicons color="white" name="swap-horizontal" size={20} />
            <Text color="white">
              {isSubmitting ? "Transferindo..." : "Transferir itens"}
            </Text>
          </Button>
        </YStack>
      </YStack>
    </SafeAreaView>
  );
}
