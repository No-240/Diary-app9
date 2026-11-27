import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, usePreventRemove, useRouter } from "expo-router";
import { editDiary } from "../../src/features/diary/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import { COLORS, RADIUS, SPACE } from "../../src/styles/tokens";

export default function EditScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id: string }>();

  const saving = useAppSelector((state) => state.diary.saving);
  const entry = useAppSelector((state) =>
    state.diary.entries.find((item) => item.id === Number(id))
  );

  const [title, setTitle] = useState(entry?.title || "");
  const [body, setBody] = useState(entry?.body || "");
  const [mood, setMood] = useState(entry?.mood || "🙂");
  const [allowLeave, setAllowLeave] = useState(false);

  const dirty =
    !!entry &&
    (title !== entry.title || body !== entry.body || mood !== entry.mood);

  const disablePrevention = usePreventRemove(dirty && !allowLeave, ({ repeat }) => {
    Alert.alert(
      "Perubahan belum disimpan",
      "Jika keluar, perubahan akan hilang. Yakin?",
      [
        { text: "Tetap di sini", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            setAllowLeave(true);
            repeat();
          },
        },
      ]
    );
  });

  if (!entry) {
    return <Text style={{ padding: 16 }}>Diary tidak ditemukan.</Text>;
  }

  const save = async () => {
    if (saving) return;

    if (title.trim().length < 3 || !body.trim()) {
      Alert.alert("Validasi", "Judul minimal 3 karakter dan isi wajib diisi");
      return;
    }

    try {
      await dispatch(
        editDiary({
          id: entry.id,
          data: { title: title.trim(), body: body.trim(), mood },
        })
      ).unwrap();

      setAllowLeave(true);
      disablePrevention();
      router.replace({ pathname: "/detail/[id]", params: { id: String(entry.id) } });
    } catch (error) {
      Alert.alert("Error", "Gagal memperbarui diary");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Edit Diary</Text>

      <TextInput value={title} onChangeText={setTitle} style={styles.input} />
      <TextInput
        value={body}
        onChangeText={setBody}
        multiline
        style={[styles.input, styles.body]}
      />
      <TextInput value={mood} onChangeText={setMood} style={styles.input} />

      <Pressable
        onPress={save}
        disabled={saving}
        style={[styles.button, saving && styles.disabled]}
      >
        <Text style={styles.white}>
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Text>
      </Pressable>
    </View>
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
  body: { minHeight: 140, textAlignVertical: "top" },
  button: {
    padding: 14,
    alignItems: "center",
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.accent,
  },
  disabled: { opacity: 0.5 },
  white: { color: "#fff", fontWeight: "700" },
});