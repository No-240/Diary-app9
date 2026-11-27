import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { addDiary } from "../../src/features/diary/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { COLORS, RADIUS, SPACE } from "../../src/styles/tokens";

// Tanggal lokal (toISOString memakai UTC sehingga bisa mundur sehari)
function todayLocal() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export default function CreateScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const saving = useAppSelector((state) => state.diary.saving);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("🙂");

  const save = async () => {
    if (saving) return;

    if (title.trim().length < 3 || !body.trim()) {
      Alert.alert("Validasi", "Judul minimal 3 karakter dan isi wajib diisi");
      return;
    }

    try {
      await dispatch(
        addDiary({
          title: title.trim(),
          diary_date: todayLocal(),
          body: body.trim(),
          mood: mood || "🙂",
        })
      ).unwrap();

      setTitle("");
      setBody("");
      setMood("🙂");
      router.replace("/");
    } catch (error) {
      Alert.alert("Error", "Diary gagal disimpan");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.heading}>Tambah Diary</Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Judul (min. 3 karakter)"
        style={styles.input}
      />
      <TextInput
        value={body}
        onChangeText={setBody}
        placeholder="Ceritakan harimu..."
        multiline
        style={[styles.input, styles.bodyInput]}
      />
      <TextInput
        value={mood}
        onChangeText={setMood}
        placeholder="Mood (emoji)"
        style={styles.input}
      />

      <Pressable
        onPress={save}
        disabled={saving}
        style={[styles.button, saving && styles.disabled]}
      >
        <Text style={styles.white}>{saving ? "Menyimpan..." : "Simpan"}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACE.l, gap: SPACE.m, backgroundColor: COLORS.background },
  heading: { fontSize: 24, fontWeight: "700", color: COLORS.text },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACE.m,
    backgroundColor: COLORS.surface,
  },
  bodyInput: { minHeight: 140, textAlignVertical: "top" },
  button: {
    padding: 14,
    alignItems: "center",
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.accent,
  },
  disabled: { opacity: 0.5 },
  white: { color: "#fff", fontWeight: "700" },
});
