import { Pressable, StyleSheet, Text, View } from "react-native";
import { DiaryEntry, isLiked } from "../services/diaryApi";
import { COLORS, RADIUS, SPACE, TYPO } from "../styles/tokens";

type Props = {
  entry: DiaryEntry;
  onPress: () => void;
  onToggleLike: () => void;
};

export default function DiaryCard({ entry, onPress, onToggleLike }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Text style={styles.mood}>{entry.mood}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{entry.title}</Text>
        <Text style={styles.date}>{entry.diary_date}</Text>
        <Text numberOfLines={2} style={styles.preview}>
          {entry.preview}
        </Text>
      </View>
      <Pressable onPress={onToggleLike} hitSlop={12}>
        <Text style={styles.heart}>{isLiked(entry) ? "❤️" : "🤍"}</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: SPACE.m,
    padding: 14,
    marginBottom: SPACE.m,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
  },
  mood: { fontSize: 32 },
  title: { fontSize: TYPO.title, fontWeight: "700", color: COLORS.text },
  date: { color: COLORS.muted, marginVertical: 4 },
  preview: { color: COLORS.text },
  heart: { fontSize: 22 },
});
