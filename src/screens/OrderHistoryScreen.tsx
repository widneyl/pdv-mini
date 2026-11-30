import { useCallback, useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Card, Spinner, Text, XStack, YStack } from "tamagui";
import { useSession } from "@/contexts/SessionContext";
import type { Order } from "@/model/order";
import type { PosStackParamList } from "@/navigation/types";
import { orderService } from "@/services/orderService";
import { restaurantTableService } from "@/services/restaurantTableService";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";

type Props = NativeStackScreenProps<PosStackParamList, "OrderHistory">;

export function OrderHistoryScreen({ navigation }: Props) {
  const { isManager, loading: sessionLoading } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [tableNumbers, setTableNumbers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [history, tables] = await Promise.all([
        orderService.history(),
        restaurantTableService.list(),
      ]);
      setOrders(history);
      setTableNumbers(
        Object.fromEntries(tables.map((table) => [table.id, table.number])),
      );
    } catch {
      setError("Não foi possível carregar o histórico.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!sessionLoading && !isManager) {
    return null;
  }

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

    if (orders.length === 0) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Ionicons name="time-outline" size={40} />
          <Text color="$color10" fontSize="$4">
            Nenhum pedido encerrado
          </Text>
        </YStack>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <YStack gap="$2">
          {orders.map((order) => {
            const total = order.orderItemSnapshot.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0,
            );
            const items = order.orderItemSnapshot.reduce(
              (sum, item) => sum + item.quantity,
              0,
            );
            const tableNumber = tableNumbers[order.restaurantTableRef];

            return (
              <Card
                key={order.id}
                padding="$3"
                borderRadius="$5"
                backgroundColor="$gray1"
                borderWidth={1}
                borderColor="$borderColor"
                pressStyle={{ opacity: 0.7 }}
                onPress={() =>
                  navigation.navigate("OrderHistoryDetail", {
                    order,
                    tableNumber,
                  })
                }
              >
                <YStack gap="$2">
                  <XStack alignItems="center" justifyContent="space-between">
                    <Text fontSize="$4" fontWeight="800">
                      Mesa {tableNumber ?? "—"}
                    </Text>
                    <XStack alignItems="center" gap="$2">
                      <Text fontSize="$4" fontWeight="800">
                        {formatCurrency(total)}
                      </Text>
                      <Ionicons name="chevron-forward" size={18} />
                    </XStack>
                  </XStack>

                  <XStack alignItems="center" justifyContent="space-between">
                    <Text fontSize="$3" color="$color10">
                      {formatDateTime(order.finishedAt ?? order.createdAt)}
                    </Text>
                    <Text fontSize="$3" color="$color10">
                      {items} itens
                    </Text>
                  </XStack>
                </YStack>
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
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} />
          </Button>
          <YStack flex={1}>
            <Text fontSize="$7" fontWeight="800">
              Histórico
            </Text>
            <Text fontSize="$3" color="$color10">
              Pedidos encerrados
            </Text>
          </YStack>
        </XStack>

        {renderContent()}
      </YStack>
    </SafeAreaView>
  );
}
