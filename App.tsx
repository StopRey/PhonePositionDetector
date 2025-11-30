import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, StatusBar } from 'react-native';
import { accelerometer, setUpdateIntervalForType, SensorTypes } from "react-native-sensors";

export default function App() {
  const [prediction, setPrediction] = useState("Очікування...");
  const [sensorData, setSensorData] = useState({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    // Оновлення сенсорів (10 разів на секунду)
    setUpdateIntervalForType(SensorTypes.accelerometer, 100);

    const subscription = accelerometer.subscribe(({ x, y, z }) => {
      setSensorData({ x, y, z });
      
      // --- ЕМУЛЯЦІЯ ML МОДЕЛІ (JS INFERENCE) ---
      // Ми використовуємо логіку на основі твоїх даних:
      // Table_Up: Z біля 9.8
      // Table_Down: Z біля -9.8
      // Vertical: Y біля 9.8 (або > 7)
      // Horizontal: X біля 9.8 (або > 7)
      
      let detectedClass = "Pocket"; // За замовчуванням - кишеня/шум

      if (z > 8.5) {
        detectedClass = "Table_Up";
      } else if (z < -8.5) {
        detectedClass = "Table_Down";
      } else if (y > 7.0) {
        detectedClass = "Vertical_Hand";
      } else if (Math.abs(x) > 7.0) {
        detectedClass = "Horizontal_Hand";
      } else {
        // Якщо жодна з чітких поз не підходить -> це кишеня або рух
        detectedClass = "Pocket";
      }

      setPrediction(detectedClass);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Колір фону залежно від класу
  const getBackgroundColor = () => {
    switch (prediction) {
      case "Table_Up": return "#2196F3"; // Синій
      case "Table_Down": return "#607D8B"; // Сірий
      case "Pocket": return "#333333"; // Темний
      case "Vertical_Hand": return "#4CAF50"; // Зелений
      case "Horizontal_Hand": return "#FF9800"; // Помаранчевий
      default: return "#fff";
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getBackgroundColor() }]}>
      <StatusBar hidden />
      <Text style={styles.label}>AI POSITION DETECTOR</Text>
      
      {/* Головний результат */}
      <Text style={styles.result}>
        {prediction}
      </Text>
      
      {/* Сирі дані */}
      <View style={styles.debugBox}>
        <Text style={styles.debugText}>X: {sensorData.x.toFixed(2)}</Text>
        <Text style={styles.debugText}>Y: {sensorData.y.toFixed(2)}</Text>
        <Text style={styles.debugText}>Z: {sensorData.z.toFixed(2)}</Text>
      </View>

      <Text style={styles.footer}>Lab Work #5 - Var 6 (JS Edition)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  label: { fontSize: 18, fontWeight: 'bold', color: 'rgba(255,255,255,0.7)', marginBottom: 20, letterSpacing: 2 },
  result: { fontSize: 48, fontWeight: 'bold', color: '#fff', marginBottom: 40, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.3)', textShadowRadius: 10 },
  debugBox: { flexDirection: 'row', gap: 15, padding: 20, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 15 },
  debugText: { fontFamily: 'monospace', fontSize: 16, color: '#fff', fontWeight: 'bold' },
  footer: { position: 'absolute', bottom: 30, color: 'rgba(255,255,255,0.5)' }
});