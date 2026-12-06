import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Button, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { supabase } from "../../supabase";

type Bean = {
  id: string;
  name: string;
  roaster: string | null;
  purchased_on: string | null;
};

export default function BeansScreen() {
  const router = useRouter();
  const [beans, setBeans] = useState<Bean[]>([]);
  const [message, setMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const { data, error } = await supabase
          .from("beans")
          .select("id, name, roaster, purchased_on")
          .order("created_at", { ascending: false });
        if (error) {
          setMessage("読み込み失敗: " + error.message);
        } else {
          setBeans(data ?? []);
        }
      };
      load();
    }, []),
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>コーヒー豆一覧</Text>
      <Button title="豆を登録" onPress={() => router.push("/new-bean")} />
      {message ? <Text>{message}</Text> : null}
      {beans.length === 0 ? (
        <Text>まだ豆が登録されていません</Text>
      ) : (
        beans.map((bean) => (
          <Pressable
            key={bean.id}
            style={styles.card}
            onPress={() =>
              router.push({ pathname: "/bean/[id]", params: { id: bean.id } })
            }
          >
            <Text style={styles.name}>{bean.name}</Text>
            {bean.roaster ? <Text>{bean.roaster}</Text> : null}
            {bean.purchased_on ? (
              <Text>購入日: {bean.purchased_on}</Text>
            ) : null}
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: "bold" },
  card: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12 },
  name: { fontSize: 18, fontWeight: "bold" },
});
