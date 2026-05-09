import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function InfoScreen() {
  // Разделы справки
  const sections = [
    {
      id: 'about',
      icon: 'information-circle-outline',
      title: 'Қолданба туралы',
      content:
        '«Kezek Time» – мектеп асханасындағы кезек уақытын болжауға арналған құрал. ' +
        'Қолданба математикалық модельдерді қолдана отырып, күту уақытын есептейді ' +
        'және кезекті азайту жолдарын ұсынады.',
    },
    {
      id: 'model',
      icon: 'calculator-outline',
      title: 'Математикалық модель',
      content:
        'Негізгі модель – M/M/c көпарналы кезек жүйесі. Ол мына параметрлерді пайдаланады:\n\n' +
        '• λ (лямбда) – адамдардың келу қарқындылығы (адам/мин)\n' +
        '• μ (мю) – қызмет көрсету қарқындылығы (адам/мин), μ = 60 / t, мұндағы t – бір адамға кететін уақыт (сек)\n' +
        '• c – қызмет көрсету терезелерінің саны\n\n' +
        'Негізгі формулалар:\n' +
        '• Жүктеме: ρ = λ / (c·μ)\n' +
        '• Кезектің орташа ұзындығы (Lq) және күту уақыты (Wq) Эрланг формуласы арқылы есептеледі.\n' +
        '• Егер λ енгізілмесе, жеделдетілген әдіс қолданылады: T = N · t / c, мұнда N – кезектегі адам саны.',
    },
    {
      id: 'terms',
      icon: 'book-outline',
      title: 'Терминдер сөздігі',
      content: [
        '👥 Кезектегі адам саны – қазіргі кезекте тұрған оқушылар саны.',
        '⏱️ Қызмет көрсету уақыты – бір оқушыға тамақ беруге кететін орташа уақыт (секунд).',
        '🍽️ Қызмет көрсету терезелері – асханадағы касса немесе таратушылар саны.',
        '🚶 Келу жиілігі (λ) – минутына кезекке қосылатын адамдардың орташа саны.',
        '📊 Жүктеме (ρ) – жүйенің қаншалықты бос емес екенін көрсетеді. Егер ρ ≥ 1 болса, кезек шексіз өседі.',
        '⏳ Күту уақыты – кезектегі соңғы адамның тамақ алуға дейін күтетін уақыты.',
      ],
    },
    {
      id: 'howto',
      icon: 'compass-outline',
      title: 'Қалай пайдалану керек',
      content: [
        '1. «Параметрлер» бөліміне өтіңіз.',
        '2. Кезектегі адам санын, қызмет көрсету уақытын және терезе санын енгізіңіз.',
        '3. Қосымша нақты есептеу үшін адамдардың келу жиілігін (λ) толтырыңыз.',
        '4. «Есептеу» батырмасын басыңыз.',
        '5. Нәтиже экранында күту уақытын, кезек ұзындығын және ұсыныстарды көресіз.',
        '6. Қажет болса, параметрлерді өзгертіп қайта есептеңіз.',
      ],
    },
    {
      id: 'example',
      icon: 'bulb-outline',
      title: 'Мысал',
      content:
        'Асханада 20 адам кезекте тұр, 2 терезе жұмыс істейді, бір адамға қызмет көрсету 45 секунд. ' +
        'Жеделдетілген есеп: 20·45/2 = 450 секунд = 7 минут 30 секунд.\n\n' +
        'Егер келу жиілігі минутына 5 адам болса, M/M/c бойынша күту уақыты шамамен 6 минут 20 секунд, ' +
        'ал кезек ұзындығы 9 адам. Үшінші терезені қоссақ, күту уақыты 1.5 минутқа дейін төмендейді.',
    },
  ];

  // Обработка ссылки (например, на источник формулы, но без авторов)
  const handleLink = () => {
    // Можно открыть Wikipedia или другой ресурс, но пока ничего не делаем
    // или просто показываем сообщение
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom', 'top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ЗАГОЛОВОК */}
        <View style={styles.header}>
          <Ionicons name="help-circle-outline" size={44} color="#2f95dc" />
          <Text style={styles.headerTitle}>Анықтама</Text>
          <Text style={styles.headerSubtitle}>
            Қолданба жұмысы және математикалық модель туралы мәлімет
          </Text>
        </View>

        {/* ДИНАМИЧЕСКИЕ КАРТОЧКИ С РАЗДЕЛАМИ */}
        {sections.map((section) => (
          <View key={section.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name={section.icon as any} size={26} color="#2f95dc" />
              <Text style={styles.cardTitle}>{section.title}</Text>
            </View>
            {Array.isArray(section.content) ? (
              <View style={styles.listContainer}>
                {section.content.map((item, idx) => (
                  <Text key={idx} style={styles.listItem}>
                    {item}
                  </Text>
                ))}
              </View>
            ) : (
              <Text style={styles.cardText}>{section.content}</Text>
            )}
          </View>
        ))}

        {/* ПРИМЕЧАНИЕ ОБ ИСТОЧНИКАХ (без упоминания авторов) */}
        <View style={styles.noteCard}>
          <Ionicons name="school-outline" size={22} color="#6c7a89" />
          <Text style={styles.noteText}>
            Математикалық модель – көп арналы кезек жүйесінің классикалық теориясы (M/M/c). 
            Формулалар кезектер теориясының жалпыға белгілі нәтижелері болып табылады.
          </Text>
        </View>

        {/* ДОПОЛНИТЕЛЬНЫЙ БЛОК: ТИПОВЫЕ ЗНАЧЕНИЯ */}
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Типтік мәндер</Text>
          <View style={styles.tipRow}>
            <Text style={styles.tipLabel}>Таңертең:</Text>
            <Text style={styles.tipValue}>5–10 адам, 2 терезе, 40–50 сек</Text>
          </View>
          <View style={styles.tipRow}>
            <Text style={styles.tipLabel}>Үлкен үзіліс:</Text>
            <Text style={styles.tipValue}>25–40 адам, 3 терезе, 45–55 сек</Text>
          </View>
          <View style={styles.tipRow}>
            <Text style={styles.tipLabel}>Түскі ас:</Text>
            <Text style={styles.tipValue}>15–25 адам, 2–3 терезе, 45–50 сек</Text>
          </View>
        </View>

        {/* НИЖНИЙ ОТСТУП */}
        <View style={{ height: 30 }} />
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
    paddingBottom: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a2e3b',
    marginTop: 12,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#5f6c7a',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 22,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a2e3b',
    marginLeft: 12,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#2c3e50',
  },
  listContainer: {
    marginTop: 4,
  },
  listItem: {
    fontSize: 15,
    lineHeight: 22,
    color: '#2c3e50',
    marginBottom: 8,
    paddingLeft: 8,
  },
  noteCard: {
    backgroundColor: '#eef6ff',
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 18,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: '#d0e3f0',
  },
  noteText: {
    fontSize: 14,
    color: '#1e4b6a',
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 18,
  },
  contactText: {
    fontSize: 15,
    color: '#2f95dc',
    marginLeft: 8,
  },
  tipCard: {
    backgroundColor: '#fff3e0',
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ffe0b2',
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#bf5e00',
    marginBottom: 14,
  },
  tipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tipLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#5f3c00',
  },
  tipValue: {
    fontSize: 15,
    color: '#5f3c00',
  },
});