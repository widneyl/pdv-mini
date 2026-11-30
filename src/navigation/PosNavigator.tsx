import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TablesProvider } from "@/contexts/TablesContext";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { MenuItemsScreen } from "@/screens/MenuItemsScreen";
import { MenuItemFormScreen } from "@/screens/MenuItemFormScreen";
import { OrderHistoryScreen } from "@/screens/OrderHistoryScreen";
import { OrderHistoryDetailScreen } from "@/screens/OrderHistoryDetailScreen";
import { TablesScreen } from "@/screens/TablesScreen";
import { TablesSettingsScreen } from "@/screens/TablesSettingsScreen";
import { TableFormScreen } from "@/screens/TableFormScreen";
import { UsersSettingsScreen } from "@/screens/UsersSettingsScreen";
import { UserFormScreen } from "@/screens/UserFormScreen";
import { TableNavigator } from "./TableNavigator";
import type { PosStackParamList } from "./types";

const Stack = createNativeStackNavigator<PosStackParamList>();

export function PosNavigator() {
  return (
    <TablesProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tables" component={TablesScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="TablesSettings" component={TablesSettingsScreen} />
        <Stack.Screen name="TableForm" component={TableFormScreen} />
        <Stack.Screen name="MenuItems" component={MenuItemsScreen} />
        <Stack.Screen name="MenuItemForm" component={MenuItemFormScreen} />
        <Stack.Screen name="UsersSettings" component={UsersSettingsScreen} />
        <Stack.Screen name="UserForm" component={UserFormScreen} />
        <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
        <Stack.Screen
          name="OrderHistoryDetail"
          component={OrderHistoryDetailScreen}
        />
        <Stack.Screen name="Table" component={TableNavigator} />
      </Stack.Navigator>
    </TablesProvider>
  );
}
