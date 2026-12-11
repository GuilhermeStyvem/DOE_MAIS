import { useRef, useState, type ReactNode } from "react";
import { Animated, type LayoutChangeEvent } from "react-native";

type ScrollRevealProps = {
  scrollY: Animated.Value;
  viewportHeight: number;
  delay?: number;
  children: ReactNode;
};

export default function ScrollReveal({ scrollY, viewportHeight, delay = 0, children }: ScrollRevealProps) {
  const entrada = useRef(new Animated.Value(0)).current;
  const iniciou = useRef(false);
  const [posicaoY, setPosicaoY] = useState(0);

  function handleLayout(event: LayoutChangeEvent) {
    setPosicaoY(event.nativeEvent.layout.y);
    if (iniciou.current) return;
    iniciou.current = true;
    Animated.timing(entrada, { toValue: 1, duration: 450, delay, useNativeDriver: true }).start();
  }

  const inicio = posicaoY - viewportHeight + 40;
  const progresso = scrollY.interpolate({ inputRange: [inicio, inicio + 120], outputRange: [0, 1], extrapolate: "clamp" });
  const opacity = Animated.multiply(progresso, entrada);
  const translateY = Animated.multiply(Animated.subtract(1, opacity), 28);

  return (
    <Animated.View onLayout={handleLayout} style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}
