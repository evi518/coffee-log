import { Stack } from "expo-router";
import { colors } from "../theme";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#FFFFFF",
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: "ログイン" }} />
      <Stack.Screen name="beans" options={{ title: "コーヒー豆一覧" }} />
      <Stack.Screen name="new-bean" options={{ title: "豆を登録" }} />
      <Stack.Screen name="edit-bean/[id]" options={{ title: "豆を編集" }} />
      <Stack.Screen name="bean/[id]" options={{ title: "豆の詳細" }} />
      <Stack.Screen name="edit-review/[id]" options={{ title: "感想を編集" }} />
    </Stack>
  );
}
