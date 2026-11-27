import { Alert, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { editDiary, removeDiary } from "../../src/features/diary/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { isLiked } from "../../src/services/diaryApi";
import { COLORS, RADIUS, SPACE } from "../../src/styles/tokens";

export default function DetailScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id: string }>();

  const deleting = useAppSelector((state) => state.diary.deleting);
  const entry = useAppSelector((state) =>
    state.diary.entries.find((item) => item.id === Number(id))
  );

  if (!entry) {
    return <Text style={{ padding: 16 }}>Diary tidak ditemukan.</Text>;
  }

  const confirmDelete = () => {
    Alert.alert("Hapus Diary", "Data akan dihapus dari MySQL.", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await dispatch(removeDiary(entry.id)).unwrap();
            router.replace("/");
          } catch (error) {
            Alert.alert("Error", "Gagal menghapus diary");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.mood}>{entry.mood}</Text>
      <Text style={styles.title}>{entry.title}</Text>
      <Text style={styles.date}>{entry.diary_date}</Text>
      <Text style={styles.created}>Dibuat: {entry.created_at}</Text>
      <Text style={styles.body}>{entry.body}</Text>

      <Pressable
        onPress={() =>
          dispatch(editDiary({ id: entry.id, data: { liked: !isLiked(entry) } }))
        }
        style={styles.like}
      >
        <Text style={styles.likeText}>
          {isLiked(entry) ? "❤️ Hapus dari Favorit" : "🤍 Tambah ke Favorit"}
        </Text>
      </Pressable>

      <Pressable
        onPress={() =>
          router.push({ pathname: "/edit/[id]", params: { id: String(entry.id) } })
        }
        style={styles.edit}
      >
        <Text style={styles.white}>Edit Diary</Text>
      </Pressable>

      <Pressable
        onPress={confirmDelete}
        disabled={deleting}
        style={[styles.delete, deleting && styles.disabled]}
      >
        <Text style={styles.white}>{deleting ? "Menghapus..." : "Hapus Diary"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACE.l, gap: SPACE.m },
  mood: { fontSize: 60 },
  title: { fontSize: 26, fontWeight: "700", color: COLORS.text },
  date: { color: COLORS.muted },
  created: { color: COLORS.muted, fontSize: 12 },
  body: { fontSize: 16, lineHeight: 24 },
  like: {
    padding: 14,
    alignItems: "center",
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  likeText: { fontWeight: "700", color: COLORS.text },
  edit: {
    padding: 14,
    alignItems: "center",
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.accent,
  },
  delete: {
    padding: 14,
    alignItems: "center",
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.danger,
  },
  disabled: { opacity: 0.5 },
  white: { color: "#fff", fontWeight: "700" },
});
