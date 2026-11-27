import { useCallback } from "react";
import { FlatList, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { editDiary, fetchDiaries } from "../../src/features/diary/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import DiaryCard from "../../src/components/DiaryCard";
import { isLiked } from "../../src/services/diaryApi";
import { COLORS, SPACE, TYPO } from "../../src/styles/tokens";

export default function FavoritesScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { entries, loading } = useAppSelector((state) => state.diary);

  // Ambil semua diary (tanpa filter search) setiap tab ini dibuka
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchDiaries());
    }, [dispatch])
  );

  const favorites = entries.filter(isLiked);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.heading}>Diary Favorit</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        refreshing={loading}
        onRefresh={() => dispatch(fetchDiaries())}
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
              dispatch(editDiary({ id: item.id, data: { liked: false } }))
            }
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Belum ada diary favorit.</Text>
        }
      />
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
  empty: { textAlign: "center", marginTop: 40, color: COLORS.muted },
});
