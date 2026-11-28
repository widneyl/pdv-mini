import { useCallback, useMemo, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Button, Card, Spinner, Text, XStack, YStack } from "tamagui";
import { UserRole } from "@/model/user";
import type { PosStackParamList } from "@/navigation/types";
import { userService, type SafeUser } from "@/services/userService";
import { getApiErrorMessage } from "@/utils/apiError";

type Props = NativeStackScreenProps<PosStackParamList, "UsersSettings">;

export function UsersSettingsScreen({ navigation }: Props) {
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...users].sort((a, b) => a.name.localeCompare(b.name)),
    [users],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await userService.list());
    } catch {
      setError("Não foi possível carregar os funcionários.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const confirmDelete = (user: SafeUser) => {
    Alert.alert("Excluir funcionário", `Deseja excluir "${user.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          setDeletingId(user.id);
          try {
            await userService.delete(user.id);
            setUsers((current) => current.filter((entry) => entry.id !== user.id));
          } catch (deleteError) {
            Alert.alert(
              "Não foi possível excluir",
              getApiErrorMessage(deleteError, "Tente novamente."),
            );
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

    if (sorted.length === 0) {
      return (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$3">
          <Ionicons name="people-outline" size={40} />
          <Text color="$color10" fontSize="$4">
            Nenhum funcionário cadastrado
          </Text>
          <Button
            backgroundColor="$blue10"
            color="white"
            onPress={() => navigation.navigate("UserForm", {})}
          >
            <Text color="white" fontWeight="700">
              Criar primeiro funcionário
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
          {sorted.map((user) => {
            const isManager = user.type === UserRole.MANAGER;

            return (
              <Card
                key={user.id}
                padding="$3"
                borderRadius="$5"
                backgroundColor="$gray1"
                borderWidth={1}
                borderColor="$borderColor"
              >
                <XStack alignItems="center" justifyContent="space-between" gap="$3">
                  <YStack flex={1} gap="$1">
                    <Text fontSize="$4" fontWeight="800">
                      {user.name}
                    </Text>
                    <XStack alignItems="center" gap="$2">
                      <Card
                        paddingHorizontal="$2"
                        paddingVertical="$1"
                        borderRadius="$2"
                        backgroundColor={isManager ? "$blue3" : "$gray4"}
                      >
                        <Text
                          fontSize="$2"
                          fontWeight="700"
                          color={isManager ? "$blue10" : "$color10"}
                        >
                          {user.type}
                        </Text>
                      </Card>
                    </XStack>
                  </YStack>

                  <XStack alignItems="center" gap="$1">
                    <Button
                      size="$3"
                      circular
                      chromeless
                      accessibilityLabel={`Editar ${user.name}`}
                      onPress={() =>
                        navigation.navigate("UserForm", { id: user.id })
                      }
                    >
                      <Ionicons name="pencil-outline" size={20} />
                    </Button>
                    <Button
                      size="$3"
                      circular
                      chromeless
                      accessibilityLabel={`Excluir ${user.name}`}
                      disabled={deletingId === user.id}
                      opacity={deletingId === user.id ? 0.5 : 1}
                      onPress={() => confirmDelete(user)}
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
              Funcionários
            </Text>
            <Text fontSize="$3" color="$color10">
              {sorted.length} cadastrados
            </Text>
          </YStack>
          {!loading && !error && sorted.length > 0 ? (
            <Button
              size="$3"
              circular
              chromeless
              accessibilityLabel="Criar funcionário"
              onPress={() => navigation.navigate("UserForm", {})}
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
