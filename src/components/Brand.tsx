import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../constants/theme";

// Logo igual ao .brand / .brand-mark do styles.css: losango vermelho com gota branca.
export default function Brand() {
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="DOE+">
      <View style={styles.mark}>
        <View style={styles.drop} />
      </View>
      <Text style={styles.name}>
        DOE<Text style={styles.plus}>+</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 9 },
  mark: {
    width: 27,
    height: 27,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#B80F2A",
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
    borderBottomLeftRadius: 3,
    transform: [{ rotate: "45deg" }],
  },
  drop: {
    width: 8,
    height: 11,
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 6,
    transform: [{ rotate: "-45deg" }],
  },
  name: { fontFamily: fonts.serif, fontSize: 21, letterSpacing: -0.4, color: colors.crimson },
  plus: { color: colors.pink },
});
