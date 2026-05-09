import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Константы для быстрого расчёта
const DEFAULT_SERVICE_TIME = 45; // секунд на одного человека
const MIN_PEOPLE = 1;
const MAX_PEOPLE = 50;
const MIN_WINDOWS = 1;
const MAX_WINDOWS = 5;

export default function HomeScreen() {
  // Состояния для интерактива
  const [peopleCount, setPeopleCount] = useState(10);
  const [windowsCount, setWindowsCount] = useState(2);
  
  // Анимация для кнопки (пульс)
  const pulseAnim = useState(new Animated.Value(1))[0];

  // Вычисляемое время ожидания (простейшая модель: N * t / c)
  const estimatedTime = useMemo(() => {
    if (windowsCount === 0) return Infinity;
    return (peopleCount * DEFAULT_SERVICE_TIME) / windowsCount;
  }, [peopleCount, windowsCount]);

  // Форматирование времени (секунды → минуты:секунды)
  const formattedTime = useMemo(() => {
    if (estimatedTime === Infinity) return '—';
    const totalSec = Math.round(estimatedTime);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins} мин ${secs} сек`;
  }, [estimatedTime]);

  // Изменение количества людей
  const changePeople = (delta: number) => {
    setPeopleCount((prev) => {
      const newVal = prev + delta;
      if (newVal < MIN_PEOPLE) return MIN_PEOPLE;
      if (newVal > MAX_PEOPLE) return MAX_PEOPLE;
      return newVal;
    });
  };

  // Изменение количества окон
  const changeWindows = (delta: number) => {
    setWindowsCount((prev) => {
      const newVal = prev + delta;
      if (newVal < MIN_WINDOWS) return MIN_WINDOWS;
      if (newVal > MAX_WINDOWS) return MAX_WINDOWS;
      return newVal;
    });
  };

  // Анимация пульсации кнопки
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom', 'top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Верхний блок с логотипом и заголовком */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="time-outline" size={48} color="#2f95dc" />
            <Text style={styles.appName}>Kezek Time</Text>
          </View>
          <Text style={styles.tagline}>
            Мектеп асханасындағы кезек уақытын есептеу құралы
          </Text>
        </View>

        {/* Карточка быстрой оценки */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>⚡ Жылдам бағалау</Text>

          {/* Регулятор количества людей */}
          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>👥 Кезектегі адам саны</Text>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changePeople(-1)}
              >
                <Ionicons name="remove" size={24} color="#2f95dc" />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{peopleCount}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changePeople(1)}
              >
                <Ionicons name="add" size={24} color="#2f95dc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Регулятор количества окон */}
          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>🍽️ Қызмет көрсету терезелері</Text>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changeWindows(-1)}
              >
                <Ionicons name="remove" size={24} color="#2f95dc" />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{windowsCount}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => changeWindows(1)}
              >
                <Ionicons name="add" size={24} color="#2f95dc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Результат быстрого расчёта */}
          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>Болжамды күту уақыты</Text>
            <Text style={styles.resultValue}>{formattedTime}</Text>
            <Text style={styles.resultHint}>
              (бір адамға орташа {DEFAULT_SERVICE_TIME} сек)
            </Text>
          </View>

          {/* Кнопка перехода к полному расчёту */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={styles.fullCalcButton}
              activeOpacity={0.8}
              onPress={() => router.push('/input')}
            >
              <Text style={styles.fullCalcButtonText}>Толық есептеу →</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Блок с описанием приложения */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📌 Бұл қолданба не үшін?</Text>
          <Text style={styles.infoText}>
            • Кезектің күту уақытын математикалық модель арқылы болжайды{'\n'}
            • Әр түрлі параметрлерді өзгерту арқылы тиімді шешім табуға көмектеседі{'\n'}
            • Мектеп асханасындағы кезекті азайтудың жолдарын ұсынады
          </Text>
        </View>

        {/* Блок "Бүгінгі статистика" — заглушка, но создаёт объём */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>📊 Бүгінгі статистика (мысал)</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>~4.2</Text>
              <Text style={styles.statLabel}>Орташа кезек ұзындығы</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>52 с</Text>
              <Text style={styles.statLabel}>Орташа күту уақыты</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>3</Text>
              <Text style={styles.statLabel}>Ашық терезелер</Text>
            </View>
          </View>
        </View>

        {/* Копирайт / версия */}
        <Text style={styles.footer}>© 2025 Kezek Time — v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fa',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  appName: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#1a2e3b',
    marginLeft: 10,
  },
  tagline: {
    fontSize: 16,
    color: '#5f6c7a',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a2e3b',
    marginBottom: 20,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  controlLabel: {
    fontSize: 16,
    color: '#2c3e50',
    flex: 1,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 12,
    overflow: 'hidden',
  },
  counterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f0f3f6',
  },
  counterValue: {
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
  },
  resultBox: {
    backgroundColor: '#eef6ff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginVertical: 20,
  },
  resultLabel: {
    fontSize: 15,
    color: '#2f95dc',
    marginBottom: 6,
  },
  resultValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1a2e3b',
  },
  resultHint: {
    fontSize: 13,
    color: '#6c7a89',
    marginTop: 6,
  },
  fullCalcButton: {
    backgroundColor: '#2f95dc',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  fullCalcButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#3a4a5a',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2f95dc',
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 13,
    color: '#6c7a89',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e1e8ed',
  },
  footer: {
    textAlign: 'center',
    fontSize: 13,
    color: '#a0b3c2',
    marginTop: 10,
  },
});