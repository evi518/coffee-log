import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
import { todayText } from "../../date";
import { colors } from "../../theme";

type Bean = {
  id: string;
  name: string;
  roaster: string | null;
  origin: string | null;
  roast_level: string | null;
  process: string | null;
  roasted_on: string | null;
  weight_g: number | null;
  purchased_on: string | null;
  price: number | null;
};

type Review = {
  id: string;
  user_id: string;
  rating: number | null;
  memo: string | null;
  menu: string | null;
  strength: string | null;
  amount_ml: number | null;
  dose_g: number | null;
  grind: string | null;
  drank_on: string | null;
};

export default function BeanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [bean, setBean] = useState<Bean | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [memo, setMemo] = useState("");
  const [menu, setMenu] = useState("");
  const [strength, setStrength] = useState("");
  const [amountMl, setAmountMl] = useState("");
  const [doseG, setDoseG] = useState("");
  const [grind, setGrind] = useState("");
  const [drankOn, setDrankOn] = useState(todayText);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const { data: userData } = await supabase.auth.getUser();
        setMyId(userData.user?.id ?? null);

        const { data: beanData, error: beanError } = await supabase
          .from("beans")
          .select("*")
          .eq("id", id)
          .single();
        if (beanError) {
          setMessage("読み込み失敗: " + beanError.message);
          return;
        }
        setBean(beanData);

        const { data: reviewData, error: reviewError } = await supabase
          .from("reviews")
          .select("*")
          .eq("bean_id", id)
          .order("created_at", { ascending: false });
        if (reviewError) {
          setMessage("感想の読み込み失敗: " + reviewError.message);
          return;
        }
        setReviews(reviewData ?? []);
        // const mine = (reviewData ?? []).find(
        //   (r) => r.user_id === userData.user?.id,
        // );
        // if (mine) {
        //   setRating(mine.rating ?? 0);
        //   setMemo(mine.memo ?? "");
        //   setMenu(mine.menu ?? "");
        //   setStrength(mine.strength ?? "");
        //   setAmountMl(mine.amount_ml != null ? String(mine.amount_ml) : "");
        //   setDoseG(mine.dose_g != null ? String(mine.dose_g) : "");
        //   setGrind(mine.grind ?? "");
        //   setDrankOn(mine.drank_on ?? "");
        // }
      };
      load();
    }, [id]),
  );

  async function saveReview() {
    if (!myId) {
      setMessage("ログイン情報が取得できていません");
      return;
    }
    const { error } = await supabase.from("reviews").insert({
      bean_id: id,
      user_id: myId,
      rating: rating > 0 ? rating : null,
      memo: memo.trim() || null,
      menu: menu.trim() || null,
      strength: strength.trim() || null,
      amount_ml: amountMl.trim() ? Number(amountMl) : null,
      dose_g: doseG.trim() ? Number(doseG) : null,
      grind: grind.trim() || null,
      drank_on: drankOn.trim() || null,
    });
    if (error) {
      setMessage("保存失敗: " + error.message);
    } else {
      setMessage("感想を保存しました");
      setRating(0);
      setMemo("");
      setMenu("");
      setStrength("");
      setAmountMl("");
      setDoseG("");
      setGrind("");
      setDrankOn(todayText());
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("bean_id", id)
        .order("created_at", { ascending: false });
      setReviews(data ?? []);
    }
  }

  if (!bean) {
    return (
      <View style={styles.container}>
        <Text>{message || "読み込み中…"}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{bean.name}</Text>
      {bean.roaster ? <Text>購入店: {bean.roaster}</Text> : null}
      {bean.origin ? <Text>産地: {bean.origin}</Text> : null}
      {bean.roast_level ? <Text>焙煎度: {bean.roast_level}</Text> : null}
      {bean.process ? <Text>精製方法: {bean.process}</Text> : null}
      {bean.roasted_on ? <Text>焙煎日: {bean.roasted_on}</Text> : null}
      {bean.weight_g ? <Text>内容量: {bean.weight_g}g</Text> : null}
      {bean.purchased_on ? <Text>購入日: {bean.purchased_on}</Text> : null}
      {bean.price ? <Text>価格: {bean.price}円</Text> : null}

      <Button
        title="豆の情報を編集"
        color={colors.accent}
        onPress={() =>
          router.push({ pathname: "/edit-bean/[id]", params: { id: bean.id } })
        }
      />

      <Text style={styles.heading}>感想</Text>
      {reviews.length === 0 ? (
        <Text>まだ感想がありません</Text>
      ) : (
        reviews.map((review) => (
          <View key={review.id} style={styles.card}>
            <Text style={styles.name}>
              {review.user_id === myId ? "あなた" : "うにさん"}の感想
            </Text>
            {review.rating ? (
              <Text style={styles.reviewStars}>
                {"★".repeat(review.rating)}
              </Text>
            ) : null}
            {review.memo ? <Text>{review.memo}</Text> : null}
            {review.menu ? <Text>メニュー: {review.menu}</Text> : null}
            {review.strength ? <Text>濃さ: {review.strength}</Text> : null}
            {review.amount_ml ? (
              <Text>抽出量: {review.amount_ml}ml</Text>
            ) : null}
            {review.dose_g ? <Text>豆の量: {review.dose_g}g</Text> : null}
            {review.grind ? <Text>挽き目: {review.grind}</Text> : null}
            {review.drank_on ? <Text>飲んだ日: {review.drank_on}</Text> : null}
            {review.user_id === myId ? (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/edit-review/[id]",
                    params: { id: review.id },
                  })
                }
              >
                <Text style={styles.editLink}>この感想を編集</Text>
              </Pressable>
            ) : null}
          </View>
        ))
      )}
      <Text style={styles.heading}>感想</Text>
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
        placeholderTextColor={colors.placeholder}
        placeholder="苦みしっかり、後味すっきり など"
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
        placeholderTextColor={colors.placeholder}
        placeholder="マグニフィカの濃さ設定"
      />

      <Text>抽出量（ml）</Text>
      <TextInput
        style={styles.input}
        value={amountMl}
        onChangeText={setAmountMl}
        placeholderTextColor={colors.placeholder}
        placeholder="40"
        keyboardType="numeric"
      />

      <Text>豆の量（g）</Text>
      <TextInput
        style={styles.input}
        value={doseG}
        onChangeText={setDoseG}
        placeholderTextColor={colors.placeholder}
        placeholder="18"
        keyboardType="numeric"
      />

      <Text>挽き目</Text>
      <TextInput
        style={styles.input}
        value={grind}
        onChangeText={setGrind}
        placeholderTextColor={colors.placeholder}
        placeholder="マグニフィカの挽き目ダイヤル"
      />

      <Text>飲んだ日（YYYY-MM-DD）</Text>
      <TextInput
        style={styles.input}
        value={drankOn}
        onChangeText={setDrankOn}
        placeholderTextColor={colors.placeholder}
        placeholder="2026-12-06"
      />

      <Button title="感想を保存" color={colors.primary} onPress={saveReview} />
      {message ? <Text>{message}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 8 },
  title: { fontSize: 24, fontWeight: "bold", color: colors.text },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
    marginTop: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  name: { fontSize: 16, fontWeight: "bold", color: colors.text },
  reviewStars: { color: colors.star, fontSize: 16 },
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
  editLink: { color: colors.accent, fontWeight: "bold", marginTop: 4 },
});
