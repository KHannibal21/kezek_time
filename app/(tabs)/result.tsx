import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Типы параметров
type QueueParams = {
  people: string;
  serviceTime: string;
  windows: string;
  lambda?: string;
};

// Результаты расчёта
type CalculationResult = {
  // Основное — время для последнего в очереди (всегда)
  currentWaitTimeSec: number;
  // Для анализа (если есть lambda)
  systemLoad?: number;        // ρ
  avgQueueLength?: number;    // Lq
  avgWaitTimeSec?: number;    // Wq
  probabilityZero?: number;   // P0
  isOverloaded: boolean;
  hasLambda: boolean;
};

export default function ResultScreen() {
  const params = useLocalSearchParams<QueueParams>();

  // ---------- 1. Парсинг входных параметров ----------
  const {
    people: peopleStr,
    serviceTime: serviceTimeStr,
    windows: windowsStr,
    lambda: lambdaStr,
  } = params;

  const people = parseInt(peopleStr || '0', 10);
  const serviceTime = parseInt(serviceTimeStr || '45', 10);
  const windows = parseInt(windowsStr || '2', 10);
  const lambda = lambdaStr && lambdaStr.trim() !== '' ? parseFloat(lambdaStr) : null;

  // Интенсивность обслуживания (μ) — человек в минуту
  const mu = 60 / serviceTime; // μ = 60 / t (чел/мин)

  // ---------- 2. Вычисления ----------
  const result = useMemo<CalculationResult>(() => {
    // 1. ВСЕГДА: время ожидания для последнего в очереди (сек)
    const currentWaitTimeSec = windows > 0 ? (people * serviceTime) / windows : Infinity;

    // 2. Если lambda не задана — только базовая информация
    if (!lambda || isNaN(lambda) || lambda <= 0) {
      return {
        currentWaitTimeSec,
        isOverloaded: !isFinite(currentWaitTimeSec) || windows === 0,
        hasLambda: false,
      };
    }

    // 3. Точный режим — расчёт характеристик M/M/c
    const c = windows;
    const λ = lambda;
    const μ = mu;

    // Загрузка системы
    const ρ = λ / (c * μ);

    // Если система перегружена — очередь бесконечна
    if (ρ >= 1) {
      return {
        currentWaitTimeSec,
        systemLoad: ρ,
        isOverloaded: true,
        hasLambda: true,
      };
    }

    // Вычисление P0 — вероятность нулевой очереди
    let sum = 0;
    for (let n = 0; n < c; n++) {
      sum += Math.pow(c * ρ, n) / factorial(n);
    }
    const lastTerm = Math.pow(c * ρ, c) / (factorial(c) * (1 - ρ));
    const P0 = 1 / (sum + lastTerm);

    // Средняя длина очереди (Lq)
    const Lq = (Math.pow(c * ρ, c) * ρ) / (factorial(c) * Math.pow(1 - ρ, 2)) * P0;

    // Среднее время ожидания в очереди (Wq) в секундах
    const Wq_sec = (Lq / λ) * 60;

    return {
      currentWaitTimeSec,
      systemLoad: ρ,
      avgQueueLength: Lq,
      avgWaitTimeSec: Wq_sec,
      probabilityZero: P0,
      isOverloaded: false,
      hasLambda: true,
    };
  }, [people, serviceTime, windows, lambda, mu]);

  // ---------- 3. Форматирование ----------
  const formatTime = (seconds: number): string => {
    if (!isFinite(seconds)) return '∞';
    if (seconds < 60) return `${Math.round(seconds)} сек`;
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins} мин ${secs} сек`;
  };

  const formatNumber = (num: number, digits = 1): string => {
    if (!isFinite(num)) return '∞';
    return num.toFixed(digits);
  };

  const formatPercent = (num: number): string => {
    if (!isFinite(num)) return '—';
    return `${(num * 100).toFixed(0)}%`;
  };

  // ---------- 4. Рекомендации (на основе загрузки) ----------
  const getRecommendation = () => {
    if (!result.hasLambda) {
      return 'Жүйе талдауы үшін «Келу жиілігін» енгізіңіз.';
    }
    if (result.isOverloaded) {
      return 'Жүктеме тым жоғары (ρ ≥ 1). Қызмет көрсету терезелерінің санын көбейтіңіз немесе қызмет көрсету уақытын азайтыңыз.';
    }
    if (result.systemLoad! > 0.8) {
      return 'Жүктеме өте жоғары. Кезек тез өседі. Бір терезе қосу күту уақытын едәуір қысқартады.';
    }
    if (result.systemLoad! > 0.6) {
      return 'Жүктеме жоғары. Кезек ұзаруы мүмкін. Қызмет көрсету жылдамдығын арттыру ұсынылады.';
    }
    if (result.systemLoad! > 0.4) {
      return 'Жүктеме орташа. Жүйе тұрақты жұмыс істеп тұр.';
    }
    return 'Жүктеме төмен. Жүйе жеңіл жұмыс істейді.';
  };

  // ---------- 5. Цвет для индикатора ----------
  const loadColor = () => {
    if (!result.hasLambda || result.isOverloaded) return '#d32f2f';
    if (result.systemLoad! > 0.8) return '#f57c00';
    if (result.systemLoad! > 0.6) return '#f1c40f';
    return '#2ecc71';
  };

  // ---------- 6. Поделиться ----------
  const handleShare = async () => {
    try {
      let message = `Kezek Time есебі:\n` +
        `⏳ Күту уақыты (қазіргі кезек): ${formatTime(result.currentWaitTimeSec)}\n` +
        `👥 Кезектегі адам саны: ${people}\n`;

      if (result.hasLambda && !result.isOverloaded) {
        message += `📊 Жүктеме: ${formatPercent(result.systemLoad!)}\n` +
          `📈 Орташа кезек ұзындығы: ${formatNumber(result.avgQueueLength!)} адам\n` +
          `⏱️ Орташа күту уақыты: ${formatTime(result.avgWaitTimeSec!)}\n`;
      }
      message += `💡 ${getRecommendation()}`;

      await Share.share({ message });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right','bottom', 'top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Верхний колонтитул */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#2f95dc" />
            <Text style={styles.backText}>Қайта есептеу</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
            <Ionicons name="share-outline" size={24} color="#2f95dc" />
          </TouchableOpacity>
        </View>

        {/* ЗАГОЛОВОК */}
        <View style={styles.titleContainer}>
          <Ionicons name="bar-chart" size={40} color="#2f95dc" />
          <Text style={styles.title}>Есептеу нәтижесі</Text>
          <Text style={styles.subtitle}>
            {result.hasLambda
              ? 'Қосымша: M/M/c моделі бойынша жүйе талдауы'
              : 'Қазіргі кезек бойынша бағалау'}
          </Text>
        </View>

        {/* КАРТОЧКА С ОСНОВНЫМ РЕЗУЛЬТАТОМ — время для последнего в очереди */}
        <View style={styles.mainResultCard}>
          <Text style={styles.mainResultLabel}>
            ⏳ Кезектегі соңғы адамның күту уақыты
          </Text>
          <Text style={styles.mainResultValue}>
            {formatTime(result.currentWaitTimeSec)}
          </Text>
          {windows > 1 ? (
            <Text style={styles.mainResultHint}>
              {windows} терезе · {serviceTime} сек/адам · {people} адам
            </Text>
          ) : (
            <Text style={styles.mainResultHint}>
              1 терезе · {serviceTime} сек/адам · {people} адам
            </Text>
          )}
          {result.isOverloaded && result.hasLambda && (
            <View style={styles.warningBadge}>
              <Ionicons name="warning" size={16} color="#fff" />
              <Text style={styles.warningText}>Шексіз кезек (ρ ≥ 1)</Text>
            </View>
          )}
        </View>

        {/* БЛОК АНАЛИТИКИ — только если есть lambda */}
        {result.hasLambda && (
          <>
            <View style={styles.analysisHeader}>
              <Ionicons name="stats-chart" size={22} color="#2f95dc" />
              <Text style={styles.analysisTitle}>Жүйе талдауы (M/M/c)</Text>
            </View>

            {/* Метрики в сетке */}
            <View style={styles.metricsGrid}>
              {/* Загрузка */}
              <View style={styles.metricCard}>
                <Ionicons name="speedometer-outline" size={28} color={loadColor()} />
                <Text style={[styles.metricValue, { color: loadColor() }]}>
                  {formatPercent(result.systemLoad!)}
                </Text>
                <Text style={styles.metricLabel}>Жүктеме (ρ)</Text>
              </View>

              {/* Средняя длина очереди */}
              {!result.isOverloaded && (
                <View style={styles.metricCard}>
                  <Ionicons name="people-outline" size={28} color="#2f95dc" />
                  <Text style={styles.metricValue}>
                    {formatNumber(result.avgQueueLength!, 1)}
                  </Text>
                  <Text style={styles.metricLabel}>Орташа кезек (Lq)</Text>
                </View>
              )}

              {/* Среднее время ожидания */}
              {!result.isOverloaded && (
                <View style={styles.metricCard}>
                  <Ionicons name="time-outline" size={28} color="#2f95dc" />
                  <Text style={styles.metricValue}>
                    {formatTime(result.avgWaitTimeSec!)}
                  </Text>
                  <Text style={styles.metricLabel}>Орташа күту (Wq)</Text>
                </View>
              )}

              {/* Вероятность простоя */}
              {!result.isOverloaded && result.probabilityZero !== undefined && (
                <View style={styles.metricCard}>
                  <Ionicons name="checkmark-circle-outline" size={28} color="#2ecc71" />
                  <Text style={styles.metricValue}>
                    {formatPercent(result.probabilityZero)}
                  </Text>
                  <Text style={styles.metricLabel}>Бос тұру ықтималдығы</Text>
                </View>
              )}
            </View>

            {/* Прогресс-бар загрузки */}
            {!result.isOverloaded && (
              <View style={styles.loadCard}>
                <View style={styles.loadHeader}>
                  <Text style={styles.loadTitle}>Жүйе жүктемесі</Text>
                  <Text style={[styles.loadPercent, { color: loadColor() }]}>
                    {formatPercent(result.systemLoad!)}
                  </Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${Math.min(result.systemLoad! * 100, 100)}%`,
                        backgroundColor: loadColor(),
                      },
                    ]}
                  />
                </View>
                <View style={styles.loadScale}>
                  <Text style={styles.scaleText}>0%</Text>
                  <Text style={styles.scaleText}>50%</Text>
                  <Text style={styles.scaleText}>100%</Text>
                </View>
              </View>
            )}
          </>
        )}

        {/* РЕКОМЕНДАЦИИ */}
        <View style={styles.recommendCard}>
          <Ionicons name="bulb-outline" size={24} color="#f39c12" />
          <Text style={styles.recommendTitle}>Ұсыныс</Text>
          <Text style={styles.recommendText}>{getRecommendation()}</Text>
        </View>

        {/* ДОПОЛНИТЕЛЬНАЯ ИНФОРМАЦИЯ */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📌 Қолданылған параметрлер</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Адам саны:</Text>
            <Text style={styles.infoValue}>{people}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Қызмет көрсету уақыты:</Text>
            <Text style={styles.infoValue}>{serviceTime} сек</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Терезе саны:</Text>
            <Text style={styles.infoValue}>{windows}</Text>
          </View>
          {lambda && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Келу жиілігі (λ):</Text>
              <Text style={styles.infoValue}>{lambda} адам/мин</Text>
            </View>
          )}
        </View>

        {/* КНОПКА ПОВТОРНОГО РАСЧЁТА */}
        <TouchableOpacity
          style={styles.recalcButton}
          onPress={() => router.push('/input')}
        >
          <Ionicons name="refresh-outline" size={20} color="#2f95dc" />
          <Text style={styles.recalcText}>Параметрлерді өзгерту</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// Факториал
const factorial = (n: number): number => {
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fa',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    marginLeft: 6,
    fontSize: 16,
    color: '#2f95dc',
    fontWeight: '500',
  },
  shareButton: {
    padding: 8,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a2e3b',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#5f6c7a',
    marginTop: 4,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  mainResultCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 20,
  },
  mainResultLabel: {
    fontSize: 16,
    color: '#5f6c7a',
    marginBottom: 12,
    textAlign: 'center',
  },
  mainResultValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1a2e3b',
    textAlign: 'center',
  },
  mainResultHint: {
    fontSize: 14,
    color: '#8a9aa8',
    marginTop: 8,
  },
  warningBadge: {
    flexDirection: 'row',
    backgroundColor: '#d32f2f',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 16,
    alignItems: 'center',
  },
  warningText: {
    color: '#fff',
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  analysisTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
    marginLeft: 8,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  metricCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a2e3b',
    marginVertical: 8,
  },
  metricLabel: {
    fontSize: 13,
    color: '#6c7a89',
    textAlign: 'center',
  },
  loadCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
  },
  loadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  loadTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2e3b',
  },
  loadPercent: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 12,
    backgroundColor: '#e9ecef',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  loadScale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  scaleText: {
    fontSize: 12,
    color: '#adb5bd',
  },
  recommendCard: {
    backgroundColor: '#fff3e0',
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#ffe0b2',
  },
  recommendTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#bf5e00',
    marginLeft: 8,
    marginBottom: 8,
    width: '100%',
  },
  recommendText: {
    fontSize: 15,
    color: '#5f3c00',
    lineHeight: 22,
    marginTop: 4,
    width: '100%',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a2e3b',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 15,
    color: '#5f6c7a',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1a2e3b',
  },
  recalcButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: '#2f95dc',
    borderRadius: 18,
    backgroundColor: '#fff',
    gap: 8,
  },
  recalcText: {
    fontSize: 16,
    color: '#2f95dc',
    fontWeight: '600',
  },
});