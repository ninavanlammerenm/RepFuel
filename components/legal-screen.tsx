import { useRouter } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { t, useLanguage } from '../lib/i18n';
import { Colors, useStyles } from '../lib/theme';

const CONTACT = 'repfuel.help@gmail.com';

// Gedeelde opmaak voor privacy en voorwaarden.
export function LegalScreen({ title, sections }: { title: string; sections: { title: string; text: string }[] }) {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t(title)}</Text>
        <Text style={styles.date}>{t('Last updated: 1 January 2027')}</Text>

        {sections.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.heading}>{t(section.title)}</Text>
            <Text style={styles.text}>{t(section.text)}</Text>
          </View>
        ))}

        <TouchableOpacity style={styles.card} onPress={() => Linking.openURL(`mailto:${CONTACT}`)}>
          <Text style={styles.heading}>{t('Questions?')}</Text>
          <Text style={styles.link}>{CONTACT}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24, paddingTop: 60 },
  back: { color: colors.muted, fontSize: 16, marginBottom: 16 },
  title: { fontSize: 32, letterSpacing: -0.5, fontWeight: 'bold', color: colors.text, marginBottom: 4 },
  date: { fontSize: 13, color: colors.subtle, marginBottom: 20 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  heading: { fontSize: 16, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  text: { fontSize: 14, lineHeight: 21, color: colors.muted },
  link: { fontSize: 15, color: colors.greenText },
});
