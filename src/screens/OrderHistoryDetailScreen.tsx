import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Card, Separator, Text, XStack, YStack } from "tamagui";
import type { PosStackParamList } from "@/navigation/types";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";

type Props = NativeStackScreenProps<PosStackParamList, "OrderHistoryDetail">;

export function OrderHistoryDetailScreen({ navigation, route }: Props) {
  const { order, tableNumber } = route.params;
  const items = order.orderItemSnapshot ?? [];

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);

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
              Mesa {tableNumber ?? "—"}
            </Text>
            <Text fontSize="$3" color="$color10">
              Pedido encerrado
            </Text>
          </YStack>
        </XStack>

        <Card
          padding="$3"
          borderRadius="$5"
          backgroundColor="$gray1"
          borderWidth={1}
          borderColor="$borderColor"
        >
          <YStack gap="$2">
            <XStack justifyContent="space-between" gap="$3">
              <Text fontSize="$3" color="$color10">
                Encerrado em
              </Text>
              <Text fontSize="$3" textAlign="right" flex={1}>
                {formatDateTime(order.finishedAt ?? order.createdAt)}
              </Text>
            </XStack>

            <XStack justifyContent="space-between">
              <Text fontSize="$3" color="$color10">
                Itens
              </Text>
              <Text fontSize="$3">{quantity}</Text>
            </XStack>

            <Separator />

            <XStack justifyContent="space-between">
              <Text fontSize="$4" fontWeight="800">
                Total
              </Text>
              <Text fontSize="$4" fontWeight="800">
                {formatCurrency(total)}
              </Text>
            </XStack>
          </YStack>
        </Card>

        <Text fontSize="$5" fontWeight="800">
          Itens do pedido
        </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {items.length === 0 ? (
            <YStack
              flex={1}
              alignItems="center"
              justifyContent="center"
              gap="$2"
              paddingVertical="$6"
            >
              <Ionicons name="receipt-outline" size={32} />
              <Text color="$color10" fontSize="$4">
                Nenhum item neste pedido
              </Text>
            </YStack>
          ) : (
            <YStack gap="$2">
              {items.map((item) => (
                <Card
                  key={item.id}
                  padding="$3"
                  borderRadius="$4"
                  backgroundColor="$gray1"
                  borderWidth={1}
                  borderColor="$borderColor"
                >
                  <XStack
                    alignItems="center"
                    justifyContent="space-between"
                    gap="$3"
                  >
                    <YStack flex={1} gap="$1">
                      <Text fontSize="$4" fontWeight="700">
                        {item.title}
                      </Text>
                      <Text fontSize="$3" color="$color10">
                        {formatCurrency(item.price)} × {item.quantity}
                      </Text>
                    </YStack>

                    <Text fontSize="$4" fontWeight="800">
                      {formatCurrency(item.price * item.quantity)}
                    </Text>
                  </XStack>
                </Card>
              ))}
            </YStack>
          )}
        </ScrollView>
      </YStack>
    </SafeAreaView>
  );
}
