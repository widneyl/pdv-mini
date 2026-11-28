import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Text, XStack, YStack } from "tamagui";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTable } from "@/contexts/TableContext";
import type { TableStackParamList } from "@/navigation/types";
import { formatCurrency } from "@/utils/formatCurrency";
import { OrderStatus } from "@/model/order";
import { orderService } from "@/services/orderService";
import { useEffect, useState } from "react";

type Props = NativeStackScreenProps<TableStackParamList, "Confirmation">;

export function OrderConfirmationScreen({ navigation, route }: Props) {
  const { number, orderId } = route.params;
  const { cart, confirmOrder, clearCart } = useTable();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  const [isLoading, setIsLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isChecking, setIsChecking] = useState(Boolean(orderId));

  useEffect(() => {
    let active = true;

    if (!orderId) return;

    (async () => {
      try {
        const order = await orderService.getById(orderId);
        if (active) setIsLocked(order.status !== OrderStatus.OCCUPIED);
      } catch {
        // deixa o backend recusar a operação
      } finally {
        if (active) setIsChecking(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [orderId]);

  const handleConfirmOrder = async () => {
    if (isLocked) return;

    try {
      setIsLoading(true);
      if (orderId) {
        await orderService.addOrderItem(orderId, { orderItemSnapshot: cart });
        clearCart();
      } else {
        const payload = confirmOrder();
        await orderService.create(payload);
      }
      navigation.goBack();
    } catch (error: any) {
      console.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack flex={1} backgroundColor="$background">
        <XStack padding="$3" alignItems="center" gap="$3">
          <Button
            size="$3"
            circular
            chromeless
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={22} />
          </Button>
          <YStack flex={1}>
            <Text fontSize="$7" fontWeight="800">
              Confirmar pedido
            </Text>
            <Text fontSize="$3" color="$color10">
              Mesa {number}
            </Text>
          </YStack>
        </XStack>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 12, paddingBottom: 120 }}
        >
          <YStack gap="$2">
            {cart.map((item) => (
              <Card
                key={item.id}
                padding="$3"
                borderRadius="$5"
                backgroundColor="$gray1"
                borderWidth={1}
                borderColor="$borderColor"
              >
                <XStack alignItems="center">
                  <YStack flex={1} gap="$1">
                    <Text fontSize="$4" fontWeight="800">
                      {item.title}
                    </Text>
                    <Text fontSize="$3" color="$color10">
                      {item.quantity} × {formatCurrency(item.price)}
                    </Text>
                  </YStack>
                  <Text fontSize="$4" fontWeight="800">
                    {formatCurrency(item.price * item.quantity)}
                  </Text>
                </XStack>
              </Card>
            ))}
          </YStack>
        </ScrollView>

        <YStack
          padding="$3"
          borderTopWidth={1}
          borderTopColor="$borderColor"
          backgroundColor="$background"
          gap="$3"
        >
          {isLocked && (
            <Text color="$red10" fontSize="$3">
              Esta mesa está aguardando pagamento. Novos itens estão bloqueados.
            </Text>
          )}
          <XStack justifyContent="space-between">
            <Text color="$color10">{quantity} itens</Text>
            <Text fontSize="$5" fontWeight="800">
              {formatCurrency(total)}
            </Text>
          </XStack>
          <Button
            size="$5"
            borderRadius="$5"
            backgroundColor="$green10"
            color="white"
            disabled={isLoading || isLocked || isChecking}
            onPress={handleConfirmOrder}
          >
            {isChecking ? "Verificando mesa..." : "Confirmar e lançar na mesa"}
          </Button>
        </YStack>
      </YStack>
    </SafeAreaView>
  );
}
