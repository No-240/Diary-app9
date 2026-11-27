import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { editDiary, fetchDiaries } from "../../src/features/diary/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import DiaryCard from "../../src/components/DiaryCard";
import { isLiked } from "../../src/services/diaryApi";
import { COLORS, RADIUS, SPACE, TYPO } from "../../src/styles/tokens";

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { entries, loading, error } = useAppSelector((state) => state.diary);

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState(""); // search yang sudah di-debounce

  // Tunggu user berhenti mengetik 400 ms sebelum memanggil API
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Ambil data saat layar fokus atau kata pencarian berubah
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchDiaries(query));
    }, [dispatch, query])
  );

  const reload = () => dispatch(fetchDiaries(query));

  const renderContent = () => {
    if (loading && entries.length === 0) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text>Mengambil diary...</Text>
        </View>
      );
    }

    if (error && entries.length === 0) {
      return (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={reload} style={styles.retry}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <FlatList
        data={entries}
        keyExtractor={(item) => String(item.id)}
        refreshing={loading}
        onRefresh={reload}
        renderItem={({ item }) => (
          <DiaryCard
            entry={item}
            onPress={() =>
              router.push({
                pathname: "/detail/[id]",
                params: { id: String(item.id) },
              })
            }
            onToggleLike={() =>
              dispatch(
                editDiary({ id: item.id, data: { liked: !isLiked(item) } })
              )
            }
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {query ? `Tidak ada diary untuk "${query}".` : "Belum ada diary."}
          </Text>
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.heading}>Buku Harian</Text>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Cari diary..."
        style={styles.search}
      />
      {renderContent()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACE.l, backgroundColor: COLORS.background },
  heading: {
    fontSize: TYPO.h1,
    fontWeight: "700",
    marginBottom: SPACE.m,
    color: COLORS.text,
  },
  search: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACE.m,
    marginBottom: SPACE.m,
    backgroundColor: COLORS.surface,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: SPACE.m },
  error: { color: COLORS.danger },
  retry: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.accent,
  },
  retryText: { color: "#fff", fontWeight: "700" },
  empty: { textAlign: "center", marginTop: 40, color: COLORS.muted },
});
