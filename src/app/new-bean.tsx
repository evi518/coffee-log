import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { supabase } from "../../supabase";
import { todayText } from "../date";
import { colors } from "../theme";

export default function NewBeanScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roaster, setRoaster] = useState("");
  const [origin, setOrigin] = useState("");
  const [roastLevel, setRoastLevel] = useState("");
  const [process, setProcess] = useState("");
  const [roastedOn, setRoastedOn] = useState("");
  const [weightG, setWeightG] = useState("");
  const [purchasedOn, setPurchasedOn] = useState(todayText);
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");

  async function save() {
    if (!name.trim()) {
      setMessage("豆の名前は必須です");
      return;
    }
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("beans").insert({
      name: name.trim(),
      roaster: roaster.trim() || null,
      origin: origin.trim() || null,
      roast_level: roastLevel.trim() || null,
      process: process.trim() || null,
      roasted_on: roastedOn.trim() || null,
      weight_g: weightG.trim() ? Number(weightG) : null,
      purchased_on: purchasedOn.trim() || null,
      price: price.trim() ? Number(price) : null,
      created_by: userData.user?.id ?? null,
    });
    if (error) {
      setMessage("登録失敗: " + error.message);
    } else {
      router.back();
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>豆を登録</Text>

      <Text>豆の名前（必須）</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholderTextColor={colors.placeholder}
        placeholder="スペシャルブレンド"
      />

      <Text>購入店・焙煎店</Text>
      <TextInput
        style={styles.input}
        value={roaster}
        onChangeText={setRoaster}
        placeholderTextColor={colors.placeholder}
        placeholder="カルディ"
      />

      <Text>産地</Text>
      <TextInput
        style={styles.input}
        value={origin}
        onChangeText={setOrigin}
        placeholderTextColor={colors.placeholder}
        placeholder="ブラジル、コロンビア など"
      />

      <Text>焙煎度</Text>
      <TextInput
        style={styles.input}
        value={roastLevel}
        onChangeText={setRoastLevel}
        placeholderTextColor={colors.placeholder}
        placeholder="中深煎り など"
      />

      <Text>精製方法</Text>
      <TextInput
        style={styles.input}
        value={process}
        onChangeText={setProcess}
        placeholderTextColor={colors.placeholder}
        placeholder="ウォッシュド など"
      />

      <Text>焙煎日（YYYY-MM-DD）</Text>
      <TextInput
        style={styles.input}
        value={roastedOn}
        onChangeText={setRoastedOn}
        placeholderTextColor={colors.placeholder}
        placeholder="2026-12-01"
      />

      <Text>内容量（g）</Text>
      <TextInput
        style={styles.input}
        value={weightG}
        onChangeText={setWeightG}
        placeholderTextColor={colors.placeholder}
        placeholder="200"
        keyboardType="numeric"
      />

      <Text>購入日（YYYY-MM-DD）</Text>
      <TextInput
        style={styles.input}
        value={purchasedOn}
        onChangeText={setPurchasedOn}
        placeholderTextColor={colors.placeholder}
        placeholder="2026-12-06"
      />

      <Text>価格（円）</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        placeholderTextColor={colors.placeholder}
        placeholder="1000"
        keyboardType="numeric"
      />

      <Button title="登録する" color={colors.primary} onPress={save} />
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
});
