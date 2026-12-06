import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Button, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { supabase } from "../../../supabase";
import { colors } from "../../theme";

export default function EditBeanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const [roaster, setRoaster] = useState("");
  const [origin, setOrigin] = useState("");
  const [roastLevel, setRoastLevel] = useState("");
  const [process, setProcess] = useState("");
  const [roastedOn, setRoastedOn] = useState("");
  const [weightG, setWeightG] = useState("");
  const [purchasedOn, setPurchasedOn] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("beans")
        .select("*")
        .eq("id", id)
        .single();
      if (error) {
        setMessage("読み込み失敗: " + error.message);
        return;
      }
      setName(data.name ?? "");
      setRoaster(data.roaster ?? "");
      setOrigin(data.origin ?? "");
      setRoastLevel(data.roast_level ?? "");
      setProcess(data.process ?? "");
      setRoastedOn(data.roasted_on ?? "");
      setWeightG(data.weight_g != null ? String(data.weight_g) : "");
      setPurchasedOn(data.purchased_on ?? "");
      setPrice(data.price != null ? String(data.price) : "");
    };
    load();
  }, [id]);

  async function save() {
    if (!name.trim()) {
      setMessage("豆の名前は必須です");
      return;
    }
    const { error } = await supabase
      .from("beans")
      .update({
        name: name.trim(),
        roaster: roaster.trim() || null,
        origin: origin.trim() || null,
        roast_level: roastLevel.trim() || null,
        process: process.trim() || null,
        roasted_on: roastedOn.trim() || null,
        weight_g: weightG.trim() ? Number(weightG) : null,
        purchased_on: purchasedOn.trim() || null,
        price: price.trim() ? Number(price) : null,
      })
      .eq("id", id);
    if (error) {
      setMessage("保存失敗: " + error.message);
    } else {
      router.back();
    }
  }

  async function remove() {
    if (!confirm("この豆と感想を削除しますか？")) return;
    const { error } = await supabase.from("beans").delete().eq("id", id);
    if (error) {
      setMessage("削除失敗: " + error.message);
    } else {
      router.replace("/beans");
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>豆を編集</Text>

      <Text>豆の名前（必須）</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="スペシャルブレンド"
        placeholderTextColor={colors.placeholder}
      />

      <Text>購入店・焙煎店</Text>
      <TextInput
        style={styles.input}
        value={roaster}
        onChangeText={setRoaster}
        placeholder="カルディ"
        placeholderTextColor={colors.placeholder}
      />

      <Text>産地</Text>
      <TextInput
        style={styles.input}
        value={origin}
        onChangeText={setOrigin}
        placeholder="ブラジル、コロンビア など"
        placeholderTextColor={colors.placeholder}
      />

      <Text>焙煎度</Text>
      <TextInput
        style={styles.input}
        value={roastLevel}
        onChangeText={setRoastLevel}
        placeholder="中深煎り など"
        placeholderTextColor={colors.placeholder}
      />

      <Text>精製方法</Text>
      <TextInput
        style={styles.input}
        value={process}
        onChangeText={setProcess}
        placeholder="ウォッシュド など"
        placeholderTextColor={colors.placeholder}
      />

      <Text>焙煎日（YYYY-MM-DD）</Text>
      <TextInput
        style={styles.input}
        value={roastedOn}
        onChangeText={setRoastedOn}
        placeholder="2026-12-01"
        placeholderTextColor={colors.placeholder}
      />

      <Text>内容量（g）</Text>
      <TextInput
        style={styles.input}
        value={weightG}
        onChangeText={setWeightG}
        placeholder="200"
        placeholderTextColor={colors.placeholder}
        keyboardType="numeric"
      />

      <Text>購入日（YYYY-MM-DD）</Text>
      <TextInput
        style={styles.input}
        value={purchasedOn}
        onChangeText={setPurchasedOn}
        placeholder="2026-12-06"
        placeholderTextColor={colors.placeholder}
      />

      <Text>価格（円）</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        placeholder="1000"
        placeholderTextColor={colors.placeholder}
        keyboardType="numeric"
      />

      <Button title="保存する" color={colors.primary} onPress={save} />
      <Button title="この豆を削除" color="#B3402E" onPress={remove} />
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
