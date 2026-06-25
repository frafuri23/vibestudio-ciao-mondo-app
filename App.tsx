import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  TouchableOpacity,
  GestureResponderEvent,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

const COLORS = ["#ffffff", "#f87171", "#60a5fa", "#4ade80", "#facc15", "#c084fc"];
const SIZES = [2, 5, 10, 18];

interface Stroke {
  d: string;
  color: string;
  size: number;
}

function Blackboard() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentColor, setCurrentColor] = useState(COLORS[0]);
  const [currentSize, setCurrentSize] = useState(SIZES[1]);
  const currentPath = useRef<string>("");
  const isDrawing = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt: GestureResponderEvent) => {
        const { locationX, locationY } = evt.nativeEvent;
        currentPath.current = `M${locationX.toFixed(1)},${locationY.toFixed(1)}`;
        isDrawing.current = true;
      },
      onPanResponderMove: (evt: GestureResponderEvent) => {
        if (!isDrawing.current) return;
        const { locationX, locationY } = evt.nativeEvent;
        currentPath.current += ` L${locationX.toFixed(1)},${locationY.toFixed(1)}`;
        // force re-render to show live stroke
        setStrokes((prev) => {
          const copy = [...prev];
          // update last "in-progress" entry if it exists
          if (copy.length > 0 && copy[copy.length - 1].__inProgress) {
            copy[copy.length - 1] = {
              d: currentPath.current,
              color: colorRef.current,
              size: sizeRef.current,
              __inProgress: true,
            } as any;
            return copy;
          }
          return [
            ...copy,
            {
              d: currentPath.current,
              color: colorRef.current,
              size: sizeRef.current,
              __inProgress: true,
            } as any,
          ];
        });
      },
      onPanResponderRelease: () => {
        isDrawing.current = false;
        setStrokes((prev) => {
          const copy = [...prev];
          if (copy.length > 0 && (copy[copy.length - 1] as any).__inProgress) {
            const last = copy[copy.length - 1];
            copy[copy.length - 1] = {
              d: last.d,
              color: last.color,
              size: last.size,
            };
          }
          return copy;
        });
        currentPath.current = "";
      },
    })
  ).current;

  // Refs to keep latest color/size accessible inside PanResponder closures
  const colorRef = useRef(currentColor);
  const sizeRef = useRef(currentSize);
  colorRef.current = currentColor;
  sizeRef.current = currentSize;

  const undo = () => {
    setStrokes((prev) => prev.filter((s) => !(s as any).__inProgress).slice(0, -1));
  };

  const clear = () => {
    setStrokes([]);
    currentPath.current = "";
  };

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <Text style={styles.toolbarTitle}>Lavagna</Text>
        <View style={styles.toolbarRight}>
          <TouchableOpacity style={styles.toolBtn} onPress={undo}>
            <Text style={styles.toolBtnText}>↩</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toolBtn, styles.clearBtn]} onPress={clear}>
            <Text style={[styles.toolBtnText, { color: "#ef4444" }]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Canvas */}
      <View style={styles.canvas} {...panResponder.panHandlers}>
        <Svg width={width} height="100%" style={StyleSheet.absoluteFillObject}>
          {strokes.map((s, i) => (
            <Path
              key={i}
              d={s.d}
              stroke={s.color}
              strokeWidth={s.size}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
        {strokes.length === 0 && (
          <Text style={styles.hint}>Disegna qui con il dito</Text>
        )}
      </View>

      {/* Bottom palette */}
      <View style={styles.palette}>
        {/* Sizes */}
        <View style={styles.sizeRow}>
          {SIZES.map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setCurrentSize(s)}
              style={[
                styles.sizeBtn,
                currentSize === s && styles.sizeBtnActive,
              ]}
            >
              <View
                style={{
                  width: Math.min(s * 2, 28),
                  height: Math.min(s * 2, 28),
                  borderRadius: 99,
                  backgroundColor: currentColor,
                }}
              />
            </TouchableOpacity>
          ))}
        </View>
        {/* Colors */}
        <View style={styles.colorRow}>
          {COLORS.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCurrentColor(c)}
              style={[
                styles.colorSwatch,
                { backgroundColor: c },
                currentColor === c && styles.colorSwatchActive,
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Blackboard />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2d2d4a",
  },
  toolbarTitle: {
    color: "#e2e8f0",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  toolbarRight: {
    flexDirection: "row",
    gap: 8,
  },
  toolBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#2d2d4a",
    alignItems: "center",
    justifyContent: "center",
  },
  clearBtn: {
    backgroundColor: "#3d1a1a",
  },
  toolBtnText: {
    color: "#e2e8f0",
    fontSize: 16,
    fontWeight: "600",
  },
  canvas: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  hint: {
    position: "absolute",
    alignSelf: "center",
    top: "45%",
    color: "#3d3d6a",
    fontSize: 16,
    fontStyle: "italic",
    pointerEvents: "none",
  } as any,
  palette: {
    backgroundColor: "#16213e",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#2d2d4a",
    gap: 10,
  },
  sizeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sizeBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#2d2d4a",
    alignItems: "center",
    justifyContent: "center",
  },
  sizeBtnActive: {
    backgroundColor: "#3d4a6a",
    borderWidth: 2,
    borderColor: "#7c93d4",
  },
  colorRow: {
    flexDirection: "row",
    gap: 10,
  },
  colorSwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#2d2d4a",
  },
  colorSwatchActive: {
    borderColor: "#ffffff",
    borderWidth: 3,
    transform: [{ scale: 1.15 }],
  },
});
