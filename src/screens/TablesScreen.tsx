import { useCallback, useMemo } from "react";
import { ScrollView } from "react-native";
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
} from "@/utils/tableState";

type Props = NativeStackScreenProps<PosStackParamList, "Tables">;

export function TablesScreen({ navigation }: Props) {
  const { tables, loading, error, refresh } = useTables();
  const { isManager } = useSession();

  const sorted = useMemo(
    () => [...tables].sort((a, b) => a.number - b.number),
    [tables],
  );
  const cardWidth = 117;
  const cardHeigth = 80;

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
            <YStack>
              <Text fontSize="$3" color="$color10">
                {sorted.length} mesas
              </Text>
            </YStack>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              <XStack flexWrap="wrap" gap="$2">
                {sorted.map((table) => {
                  const state = getTableState(table.order);

                  return (
                    <Card
                      key={table.id}
                      width={cardWidth}
                      height={cardHeigth}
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
            </ScrollView>
          </>
        )}
      </YStack>
    </SafeAreaView>
  );
}
