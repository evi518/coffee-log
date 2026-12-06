import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Button,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { supabase } from "../../../supabase";
import { colors } from "../../theme";

export default function EditReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [memo, setMemo] = useState("");
  const [menu, setMenu] = useState("");
  const [strength, setStrength] = useState("");
  const [amountMl, setAmountMl] = useState("");
  const [doseG, setDoseG] = useState("");
  const [grind, setGrind] = useState("");
  const [drankOn, setDrankOn] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("id", id)
        .single();
      if (error) {
        setMessage("読み込み失敗: " + error.message);
        return;
      }
      setRating(data.rating ?? 0);
      setMemo(data.memo ?? "");
      setMenu(data.menu ?? "");
      setStrength(data.strength ?? "");
      setAmountMl(data.amount_ml != null ? String(data.amount_ml) : "");
      setDoseG(data.dose_g != null ? String(data.dose_g) : "");
      setGrind(data.grind ?? "");
      setDrankOn(data.drank_on ?? "");
    };
    load();
  }, [id]);

  async function save() {
    const { error } = await supabase
      .from("reviews")
      .update({
        rating: rating > 0 ? rating : null,
        memo: memo.trim() || null,
        menu: menu.trim() || null,
        strength: strength.trim() || null,
        amount_ml: amountMl.trim() ? Number(amountMl) : null,
        dose_g: doseG.trim() ? Number(doseG) : null,
        grind: grind.trim() || null,
        drank_on: drankOn.trim() || null,
      })
      .eq("id", id);
    if (error) {
      setMessage("保存失敗: " + error.message);
    } else {
      router.back();
    }
  }

  async function remove() {
    if (!confirm("この感想を削除しますか？")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) {
      setMessage("削除失敗: " + error.message);
    } else {
      router.back();
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>感想を編集</Text>

      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setRating(n)}>
            <Text style={styles.star}>{n <= rating ? "★" : "☆"}</Text>
          </Pressable>
        ))}
      </View>

      <Text>味のメモ</Text>
      <TextInput
        style={styles.input}
        value={memo}
        onChangeText={setMemo}
        placeholder="苦みしっかり、後味すっきり など"
        placeholderTextColor={colors.placeholder}
      />

      <Text>メニュー</Text>
      <View style={styles.chips}>
        {["エスプレッソ", "スペシャルティ", "ジャポーネ", "カプチーノ"].map(
          (option) => (
            <Pressable
              key={option}
              style={[styles.chip, menu === option && styles.chipSelected]}
              onPress={() => setMenu(menu === option ? "" : option)}
            >
              <Text
                style={[
                  styles.chipText,
                  menu === option && styles.chipTextSelected,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          ),
        )}
      </View>

      <Text>濃さ</Text>
      <TextInput
        style={styles.input}
        value={strength}
        onChangeText={setStrength}
        placeholder="マグニフィカの濃さ設定"
        placeholderTextColor={colors.placeholder}
      />

      <Text>抽出量（ml）</Text>
      <TextInput
        style={styles.input}
        value={amountMl}
        onChangeText={setAmountMl}
        placeholder="40"
        placeholderTextColor={colors.placeholder}
        keyboardType="numeric"
      />

      <Text>豆の量（g）</Text>
      <TextInput
        style={styles.input}
        value={doseG}
        onChangeText={setDoseG}
        placeholder="18"
        placeholderTextColor={colors.placeholder}
        keyboardType="numeric"
      />

      <Text>挽き目</Text>
      <TextInput
        style={styles.input}
        value={grind}
        onChangeText={setGrind}
        placeholder="マグニフィカの挽き目ダイヤル"
        placeholderTextColor={colors.placeholder}
      />

      <Text>飲んだ日（YYYY-MM-DD）</Text>
      <TextInput
        style={styles.input}
        value={drankOn}
        onChangeText={setDrankOn}
        placeholder="2026-12-06"
        placeholderTextColor={colors.placeholder}
      />

      <Button title="保存する" color={colors.primary} onPress={save} />
      <Button title="この感想を削除" color="#B3402E" onPress={remove} />
      {message ? <Text>{message}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 8 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    color: colors.text,
  },
  stars: { flexDirection: "row", gap: 4 },
  star: { fontSize: 32, color: colors.star },
  chips: { flexDirection: "row", gap: 8, marginBottom: 8 },
  chip: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { color: colors.text },
  chipTextSelected: { color: "#FFFFFF", fontWeight: "bold" },
});
