import { useCallback, useMemo, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Spinner, Text, XStack, YStack } from "tamagui";
import { useTables } from "@/contexts/TablesContext";
import { useSession } from "@/contexts/SessionContext";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { PosStackParamList } from "@/navigation/types";
import { WaiterHeader } from "@/components/WaiterHeader/WaiterHeader";
import { useFocusEffect } from "@react-navigation/native";
import {
  getTableState,
  TABLE_STATE_BG,
  TABLE_STATE_TEXT,
  type TableState,
} from "@/utils/tableState";

type Props = NativeStackScreenProps<PosStackParamList, "Tables">;

type TableFilter = "all" | TableState;

const FILTERS: { value: TableFilter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "free", label: "Livres" },
  { value: "occupied", label: "Ocupadas" },
  { value: "closed", label: "Bloqueadas" },
];

export function TablesScreen({ navigation }: Props) {
  const { tables, loading, error, refresh } = useTables();
  const { isManager, clearSession } = useSession();
  const [filter, setFilter] = useState<TableFilter>("all");

  const sorted = useMemo(
    () => [...tables].sort((a, b) => a.number - b.number),
    [tables],
  );

  const counts = useMemo(() => {
    const result: Record<TableFilter, number> = {
      all: sorted.length,
      free: 0,
      occupied: 0,
      closed: 0,
    };

    for (const table of sorted) {
      result[getTableState(table.order)] += 1;
    }

    return result;
  }, [sorted]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? sorted
        : sorted.filter((table) => getTableState(table.order) === filter),
    [sorted, filter],
  );

  const cardWidth = 117;
  const cardHeight = 80;

  const handleSwitchEmployee = () => {
    Alert.alert(
      "Trocar funcionário",
      "Tem certeza que deseja sair? Você voltará para a seleção de funcionário.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            await clearSession();
            navigation.getParent()?.reset({
              index: 0,
              routes: [{ name: "WaiterSelect" }],
            });
          },
        },
      ],
    );
  };

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <YStack flex={1} backgroundColor="$background" padding="$3" gap="$3">
        <WaiterHeader
          onSettings={
            isManager ? () => navigation.navigate("Settings") : undefined
          }
          onSwitchEmployee={handleSwitchEmployee}
        />

        {loading ? (
          <YStack flex={1} alignItems="center" justifyContent="center">
            <Spinner size="large" />
          </YStack>
        ) : error ? (
          <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
            <Text color="$red10" fontSize="$3">
              {error}
            </Text>
            <Button onPress={refresh}>
              <Text fontSize="$4">Tentar novamente</Text>
            </Button>
          </YStack>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ paddingRight: 4 }}
            >
              <XStack gap="$2">
                {FILTERS.map((option) => {
                  const selected = filter === option.value;

                  return (
                    <Button
                      key={option.value}
                      size="$3"
                      height={36}
                      borderRadius="$5"
                      paddingHorizontal="$3"
                      backgroundColor={selected ? "$blue10" : "$gray1"}
                      borderWidth={1}
                      borderColor={selected ? "$blue10" : "$borderColor"}
                      onPress={() => setFilter(option.value)}
                    >
                      <Text
                        fontSize="$3"
                        fontWeight={selected ? "800" : "600"}
                        color={selected ? "white" : "$color10"}
                      >
                        {option.label} · {counts[option.value]}
                      </Text>
                    </Button>
                  );
                })}
              </XStack>
            </ScrollView>

            <YStack>
              <Text fontSize="$3" color="$color10">
                {filtered.length} mesas
              </Text>
            </YStack>

            <ScrollView
              style={{ flex: 1 }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              {filtered.length === 0 ? (
                <YStack
                  alignItems="center"
                  justifyContent="center"
                  paddingVertical="$6"
                  gap="$2"
                >
                  <Text color="$color10" fontSize="$4">
                    Nenhuma mesa neste filtro
                  </Text>
                </YStack>
              ) : (
                <XStack flexWrap="wrap" gap="$2">
                  {filtered.map((table) => {
                    const state = getTableState(table.order);

                    return (
                      <Card
                        key={table.id}
                        width={cardWidth}
                        height={cardHeight}
                        padding="$3"
                        borderRadius="$5"
                        backgroundColor={TABLE_STATE_BG[state]}
                        borderWidth={1}
                        borderColor="$borderColor"
                        onPress={() =>
                          navigation.navigate("Table", {
                            id: table.id,
                            number: table.number,
                          })
                        }
                      >
                        <YStack alignItems="center" gap="$1">
                          <Text
                            fontSize="$6"
                            fontWeight="800"
                            color={TABLE_STATE_TEXT[state]}
                          >
                            {table.number}
                          </Text>
                        </YStack>
                      </Card>
                    );
                  })}
                </XStack>
              )}
            </ScrollView>
          </>
        )}
      </YStack>
    </SafeAreaView>
  );
}
