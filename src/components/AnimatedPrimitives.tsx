import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

type PressableScaleProps = PressableProps & { style?: StyleProp<ViewStyle> };

export function PressableScale({ children, onPressIn, onPressOut, style, ...rest }: PressableScaleProps) {
  const escala = useRef(new Animated.Value(1)).current;

  function animar(valor: number) {
    Animated.spring(escala, { toValue: valor, useNativeDriver: true, speed: 30, bounciness: 8 }).start();
  }

  return (
    <Animated.View style={{ transform: [{ scale: escala }] }}>
      <Pressable
        {...rest}
        style={style}
        onPressIn={(event) => { animar(0.97); onPressIn?.(event); }}
        onPressOut={(event) => { animar(1); onPressOut?.(event); }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function HeartbeatPulse({ children, size = 56 }: { children: ReactNode; size?: number }) {
  const pulso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulso, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulso]);

  const escala = pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const haloEscala = pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] });
  const haloOpacidade = pulso.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] });

  return (
    <Animated.View style={[styles.area, { width: size, height: size }]}>
      <Animated.View style={[styles.halo, { transform: [{ scale: haloEscala }], opacity: haloOpacidade }]} />
      <Animated.View style={{ transform: [{ scale: escala }] }}>{children}</Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  area: { alignItems: "center", justifyContent: "center" },
  halo: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: 999, backgroundColor: "#9D122B" },
});
