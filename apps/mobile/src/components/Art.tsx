// One of Julio's Stitch drawings with the shared Tuti entrance: it pops in once (280 ms,
// same curve as packages/ui/art/art.css) and holds. With "reduce motion" on, it only fades in.
import { Image } from "expo-image";
import { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, Easing, StyleProp, ViewStyle } from "react-native";
import { IllustrationName, illustrations } from "../theme/illustrations";

const POP_MS = 280;
const FADE_MS = 150;
const SNAP = Easing.bezier(0.23, 1, 0.32, 1);

export function Art({ name, size, style }: { name: IllustrationName; size: number; style?: StyleProp<ViewStyle> }) {
  const progress = useRef(new Animated.Value(0)).current;
  const still = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) still.setValue(0);
        Animated.timing(progress, {
          toValue: 1,
          duration: reduce ? FADE_MS : POP_MS,
          easing: reduce ? Easing.out(Easing.ease) : SNAP,
          useNativeDriver: true,
        }).start();
      });
    return () => { cancelled = true; };
  }, [progress, still]);

  const moved = Animated.multiply(Animated.subtract(1, progress), still);
  const translateY = Animated.multiply(moved, 12);
  const scale = Animated.subtract(1, Animated.multiply(moved, 0.08));

  return (
    <Animated.View style={[{ width: size, height: size, opacity: progress, transform: [{ translateY }, { scale }] }, style]}>
      <Image source={illustrations[name]} style={{ width: size, height: size }} contentFit="contain" accessible={false} />
    </Animated.View>
  );
}
