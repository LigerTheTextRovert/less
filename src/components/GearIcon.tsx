import { StyleSheet, View } from "react-native";

interface GearIconProps {
  size?: number;
  color: string;
  holeColor: string;
}

/**
 * Minimal geometric gear icon built from RN Views.
 * Avoids emoji font inconsistencies across Android OEMs and needs no icon package.
 */
export function GearIcon({ size = 20, color, holeColor }: GearIconProps) {
  const bodySize = size * 0.72;
  const holeSize = size * 0.34;
  const toothLength = size * 0.96;
  const toothWidth = Math.max(2, size * 0.18);
  const angles = ["0deg", "45deg", "90deg", "135deg"] as const;

  return (
    <View style={[styles.root, { width: size, height: size }]}>
      {angles.map((angle) => (
        <View
          key={angle}
          style={[
            styles.layer,
            {
              width: toothWidth,
              height: toothLength,
              borderRadius: toothWidth / 2,
              backgroundColor: color,
              transform: [{ rotate: angle }],
            },
          ]}
        />
      ))}
      <View
        style={[
          styles.layer,
          {
            width: bodySize,
            height: bodySize,
            borderRadius: bodySize / 2,
            backgroundColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.layer,
          {
            width: holeSize,
            height: holeSize,
            borderRadius: holeSize / 2,
            backgroundColor: holeColor,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    justifyContent: "center",
  },
  layer: {
    position: "absolute",
  },
});
