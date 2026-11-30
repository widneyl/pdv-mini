import { RestaurantTableResponse } from "@/model/restaurantTable";
import type { TableStackParamList } from "@/navigation/types";
import { restaurantTableService } from "@/services/restaurantTableService";
import { orderService } from "@/services/orderService";
import { useSession } from "@/contexts/SessionContext";
import { useTable } from "@/contexts/TableContext";
import { useTables } from "@/contexts/TablesContext";
import { formatCurrency } from "@/utils/formatCurrency";
import { getTableState, TABLE_STATE_LABEL } from "@/utils/tableState";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Animated, BackHandler, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Separator, Text, XStack, YStack } from "tamagui";

type Props = NativeStackScreenProps<TableStackParamList, "TableDetail">;
type Tab = "items" | "bill";
type SelectionMode = "delete" | "transfer";

export function TableScreen({ navigation, route }: Props) {
  const { id, number } = route.params;
  const { isManager } = useSession();
  const [tab, setTab] = useState<Tab>("items");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState<SelectionMode | null>(
    null,
  );
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const menuX = useMemo(() => new Animated.Value(-320), []);

  const goToMenu = () => {
    if (getTableState(tableData?.order) === "closed") return;

    navigation.navigate("Menu", {
      id,
      number,
      orderId: tableData?.order?.id,
    });
  };

  const openMenu = useCallback(() => {
    setMenuOpen(true);
    Animated.timing(menuX, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [menuX]);

  const closeMenu = useCallback(() => {
    Animated.timing(menuX, {
      toValue: -320,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setMenuOpen(false));
  }, [menuX]);

  const toggleItemSelection = (id: string) => {
    setSelectedItems((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id],
    );
  };

  const openSelectionMode = (mode: SelectionMode) => {
    if (!canEditItems || !isManager) return;
    closeMenu();
    setSelectedItems([]);
    setSelectionMode(mode);
  };

  const handleBack = () => {
    if (selectionMode) {
      setSelectionMode(null);
      setSelectedItems([]);
      return;
    }
    if (menuOpen) {
      closeMenu();
      return;
    }
    navigation.goBack();
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (selectionMode) {
          setSelectionMode(null);
          setSelectedItems([]);
          return true;
        }

        if (menuOpen) {
          closeMenu();
          return true;
        }

        return false;
      },
    );

    return () => subscription.remove();
  }, [selectionMode, menuOpen, closeMenu]);

  const [tableData, setTableData] = useState<
    undefined | RestaurantTableResponse
  >(undefined);
  const { clearCart } = useTable();
  const { refresh: refreshTables } = useTables();

  const getTableData = useCallback(async () => {
    const result = await restaurantTableService.getById(id);
    setTableData(result);
  }, [id]);

  const items = tableData?.order?.orderItemSnapshot ?? [];
  const tableTotal = items.reduce((total, value) => {
    return total + value.price * value.quantity;
  }, 0)

  const orderState = getTableState(tableData?.order);
  const isClosed = orderState === "closed";
  const canEditItems = orderState === "occupied";
  const canLaunchItems = orderState !== "closed";
  const isTransferMode = selectionMode === "transfer";

  const handleDeleteSelectedItems = async () => {
    if (!isManager || !canEditItems || !selectedItems.length || isDeleting) {
      return;
    }
    const orderId = tableData?.order?.id;
    if (!orderId) return;

    try {
      setIsDeleting(true);
      const selected = items.filter((item) => selectedItems.includes(item.id));
      await orderService.removeOrderItem(orderId, {
        orderItemSnapshot: selected,
      });
      setSelectedItems([]);
      setSelectionMode(null);
      await getTableData();
      await refreshTables();
    } catch (error: any) {
      console.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStartTransfer = () => {
    const orderId = tableData?.order?.id;
    if (!orderId || !selectedItems.length || !isManager) return;

    navigation.navigate("Transfer", {
      id,
      number,
      sourceOrderId: orderId,
      itemIds: selectedItems,
    });
  };

  const [actionLoading, setActionLoading] = useState(false);

  const handleRequestBill = async () => {
    const orderId = tableData?.order?.id;
    if (!orderId || actionLoading) return;

    try {
      setActionLoading(true);
      await orderService.requestBill(orderId);
      await getTableData();
      await refreshTables();
    } catch (error: any) {
      console.error(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinish = async () => {
    const orderId = tableData?.order?.id;
    if (!orderId || actionLoading) return;

    try {
      setActionLoading(true);
      await orderService.finish(orderId);
      navigation.goBack();
    } catch (error: any) {
      console.error(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopen = async () => {
    const orderId = tableData?.order?.id;
    if (!orderId || actionLoading) return;

    try {
      setActionLoading(true);
      await orderService.reopen(orderId);
      setSelectionMode(null);
      setSelectedItems([]);
      await getTableData();
      await refreshTables();
    } catch (error: any) {
      console.error(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getTableData();
      clearCart();

      return () => {
        setSelectionMode(null);
        setSelectedItems([]);
      };
    }, [getTableData, clearCart]),
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack flex={1} backgroundColor="$background">
        <XStack alignItems="center" padding="$3" gap="$2">
          <Button
            size="$3"
            circular
            chromeless
            accessibilityLabel="Voltar"
            onPress={handleBack}
          >
            <Ionicons name="arrow-back" size={26} />
          </Button>

          {isManager && (
            <Button size="$3" circular chromeless onPress={openMenu}>
              <Ionicons name="menu-outline" size={26} />
            </Button>
          )}

          <YStack flex={1}>
            <Text fontSize="$7" fontWeight="800">
              Mesa {number}
            </Text>
            <Text fontSize="$3" color="$color10">
              {TABLE_STATE_LABEL[orderState]} · {items.length} itens
            </Text>
          </YStack>

          <Text fontSize="$5" fontWeight="800">
            {formatCurrency(tableTotal)}
          </Text>
        </XStack>

        <Separator />

        {isClosed && (
          <XStack
            alignItems="center"
            gap="$2"
            paddingHorizontal="$3"
            paddingVertical="$2"
            backgroundColor="$red3"
          >
            <Ionicons name="lock-closed-outline" size={18} color="#d33" />
            <Text fontSize="$3" color="$red10" flex={1}>
              Aguardando pagamento — novos itens bloqueados.
            </Text>
          </XStack>
        )}

        {selectionMode && canEditItems ? (
          <YStack flex={1}>
            <XStack
              alignItems="center"
              justifyContent="space-between"
              padding="$3"
            >
              <Text fontSize="$5" fontWeight="800">
                {isTransferMode ? "Transferir itens" : "Excluir produtos"}
              </Text>
              <Text fontSize="$3" color="$color10">
                {selectedItems.length} selecionados
              </Text>
            </XStack>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 12 }}
            >
              <YStack gap="$2">
                {items.map((item) => {
                  const selected = selectedItems.includes(item.id);
                  const unitTotal = item.price;
                  const total = unitTotal * item.quantity;

                  return (
                    <Card
                      key={item.id}
                      padding="$3"
                      borderRadius="$4"
                      backgroundColor={
                        selected
                          ? isTransferMode
                            ? "$blue3"
                            : "$red3"
                          : "$gray1"
                      }
                      borderWidth={1}
                      borderColor={
                        selected
                          ? isTransferMode
                            ? "$blue8"
                            : "$red8"
                          : "$borderColor"
                      }
                      onPress={() => toggleItemSelection(item.id)}
                    >
                      <XStack alignItems="center" gap="$3">
                        <Ionicons
                          name={
                            selected ? "checkmark-circle" : "ellipse-outline"
                          }
                          size={25}
                          color={
                            selected
                              ? isTransferMode
                                ? "#2f6fed"
                                : "red"
                              : undefined
                          }
                        />

                        <YStack flex={1}>
                          <Text fontSize="$4" fontWeight="700">
                            {item.title}
                          </Text>
                          <Text fontSize="$3" color="$color10">
                            {formatCurrency(unitTotal)} × {item.quantity}
                          </Text>
                        </YStack>

                        <Text fontSize="$4" fontWeight="800">
                          {formatCurrency(total)}
                        </Text>
                      </XStack>
                    </Card>
                  );
                })}
              </YStack>
            </ScrollView>

            <YStack paddingHorizontal="$3" paddingVertical="$2">
              {isManager && (
                <XStack gap="$2">
                  <Button
                    flex={1}
                    height={48}
                    borderRadius="$4"
                    backgroundColor="$red9"
                    color="white"
                    disabled={!selectedItems.length || isDeleting}
                    onPress={handleDeleteSelectedItems}
                  >
                    <Ionicons color="white" name="trash-outline" size={18} />
                    <Text color="white" fontSize="$3">
                      {isDeleting ? "Excluindo..." : "Excluir"}
                    </Text>
                  </Button>

                  <Button
                    flex={1}
                    height={48}
                    borderRadius="$4"
                    backgroundColor="$blue10"
                    color="white"
                    disabled={!selectedItems.length || isDeleting}
                    onPress={handleStartTransfer}
                  >
                    <Ionicons color="white" name="swap-horizontal" size={18} />
                    <Text color="white" fontSize="$3">
                      Transferir
                    </Text>
                  </Button>
                </XStack>
              )}
            </YStack>
          </YStack>
        ) : (
          <>
            <YStack flex={1}>
              {tab === "items" ? (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ padding: 12, paddingBottom: 12 }}
                >
                  <YStack gap="$2">
                    {items.map((item) => {
                      const unitTotal = item.price;
                      const total = unitTotal * item.quantity;

                      return (
                        <Card
                          key={item.id}
                          padding="$3"
                          borderRadius="$4"
                          backgroundColor="$gray1"
                          borderWidth={1}
                          borderColor="$borderColor"
                        >
                          <XStack
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <YStack flex={1} gap="$1">
                              <Text fontSize="$4" fontWeight="700">
                                {item.title}
                              </Text>

                              <Text fontSize="$3" color="$color10">
                                {formatCurrency(unitTotal)} × {item.quantity}
                              </Text>
                            </YStack>

                            <Text fontSize="$4" fontWeight="800">
                              {formatCurrency(total)}
                            </Text>
                          </XStack>
                        </Card>
                      );
                    })}
                  </YStack>
                </ScrollView>
              ) : (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ padding: 12, paddingBottom: 12 }}
                >
                  <YStack gap="$3">
                    <Card
                      padding="$4"
                      borderRadius="$4"
                      backgroundColor="$gray1"
                    >
                      <YStack gap="$3">
                        <XStack justifyContent="space-between">
                          <Text fontSize="$5" fontWeight="800">
                            Total
                          </Text>
                          <Text fontSize="$5" fontWeight="800">
                            {formatCurrency(tableTotal)}
                          </Text>
                        </XStack>
                      </YStack>
                    </Card>
                  </YStack>
                </ScrollView>
              )}
            </YStack>

            {tab === "items" ? (
              canLaunchItems ? (
                <YStack paddingHorizontal="$3" paddingVertical="$2">
                  <Button
                    height={48}
                    borderRadius="$4"
                    backgroundColor="$blue10"
                    onPress={goToMenu}
                  >
                    <Ionicons color="white" name="add" size={20} />
                    <Text color="white">Lançar produto</Text>
                  </Button>
                </YStack>
              ) : (
                <YStack paddingHorizontal="$3" paddingVertical="$2">
                  <Text fontSize="$3" color="$color10" textAlign="center">
                    Mesa aguardando pagamento.
                  </Text>
                </YStack>
              )
            ) : (
              <YStack paddingHorizontal="$3" paddingVertical="$2" gap="$2">
                {orderState === "occupied" && (
                  <Button
                    height={48}
                    borderRadius="$4"
                    backgroundColor="$red9"
                    color="white"
                    disabled={actionLoading}
                    onPress={handleRequestBill}
                  >
                    <Text color="white">
                      {actionLoading ? "Aguarde..." : "Pedir a conta"}
                    </Text>
                  </Button>
                )}

                {isClosed && (
                  <>
                    <Button
                      height={48}
                      borderRadius="$4"
                      backgroundColor="$gray3"
                      disabled={actionLoading}
                      onPress={handleReopen}
                    >
                      <Text>{actionLoading ? "Aguarde..." : "Reabrir mesa"}</Text>
                    </Button>
                    <Button
                      height={48}
                      borderRadius="$4"
                      backgroundColor="$green10"
                      color="white"
                      disabled={actionLoading}
                      onPress={handleFinish}
                    >
                      <Text color="white">
                        {actionLoading ? "Aguarde..." : "Confirmar pagamento"}
                      </Text>
                    </Button>
                  </>
                )}

                {orderState === "free" && (
                  <Text fontSize="$3" color="$color10" textAlign="center">
                    A mesa está livre.
                  </Text>
                )}
              </YStack>
            )}

            <XStack
              backgroundColor="$background"
              borderTopWidth={1}
              borderColor="$borderColor"
              padding="$2"
              paddingBottom="$3"
            >
              <Button flex={1} chromeless onPress={() => setTab("items")}>
                <YStack alignItems="center" gap="$1">
                  <Ionicons name="receipt-outline" size={22} />
                  <Text
                    fontSize="$2"
                    fontWeight={tab === "items" ? "800" : "400"}
                  >
                    Itens
                  </Text>
                </YStack>
              </Button>

              <Button flex={1} chromeless onPress={() => setTab("bill")}>
                <YStack alignItems="center" gap="$1">
                  <Ionicons name="wallet-outline" size={22} />
                  <Text
                    fontSize="$2"
                    fontWeight={tab === "bill" ? "800" : "400"}
                  >
                    Conta
                  </Text>
                </YStack>
              </Button>
            </XStack>
          </>
        )}

        {menuOpen && (
          <Pressable
            onPress={closeMenu}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: "rgba(0,0,0,0.35)",
            }}
          />
        )}

        {menuOpen && (
          <Animated.View
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 220,
              transform: [{ translateX: menuX }],
            }}
          >
            <YStack
              flex={1}
              backgroundColor="$background"
              padding="$4"
              gap="$2"
            >
              <XStack
                alignItems="center"
                justifyContent="space-between"
                paddingBottom="$3"
              >
                <Text fontSize="$6" fontWeight="800">
                  Menu
                </Text>

                <Button size="$3" circular chromeless onPress={closeMenu}>
                  <Ionicons name="close" size={24} />
                </Button>
              </XStack>

              <Separator />

              {canEditItems && isManager && (
                <>
                  <Button
                    justifyContent="flex-start"
                    height={52}
                    chromeless
                    onPress={() => openSelectionMode("delete")}
                  >
                    <Ionicons name="trash-outline" size={22} />
                    <Text fontSize="$4">Excluir produtos</Text>
                  </Button>

                  <Button
                    justifyContent="flex-start"
                    height={52}
                    chromeless
                    onPress={() => openSelectionMode("transfer")}
                  >
                    <Ionicons name="swap-horizontal" size={22} />
                    <Text fontSize="$4">Transferir itens</Text>
                  </Button>
                </>
              )}
            </YStack>
          </Animated.View>
        )}
      </YStack>
    </SafeAreaView>
  );
}
