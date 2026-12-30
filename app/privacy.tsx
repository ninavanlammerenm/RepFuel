import { useRouter } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { t, useLanguage } from '../lib/i18n';
import { Colors, useStyles } from '../lib/theme';

const CONTACT = 'repfuel.help@gmail.com';

const SECTIONS = [
  {
    title: 'What we store',
    text: 'Your account: email address and name. Your password is stored only in encrypted (hashed) form.\n\nYour profile: gender, date of birth, height, weight, body fat percentage (optional), activity level and goal.\n\nWhat you log: workouts, routines, your own exercises, food diary entries, weight entries and products you add. A product you add is visible only to you until it has been checked. After approval it is shared with all users, without your name or account, and stays when you delete your account.',
  },
  {
    title: 'Why we store it',
    text: 'Only to make the app work: to calculate your daily targets and to show your workouts, nutrition and records. There are no ads or tracking tools in RepFuel, and we do not sell your data.',
  },
  {
    title: 'Where it is stored',
    text: 'Your data is stored with Supabase, our database provider, on servers in the EU (Ireland). Your login is also remembered on your device.',
  },
  {
    title: 'Camera and barcodes',
    text: 'The camera is only used to scan barcodes. No photos are saved. When a product is not yet known, the barcode is sent to Open Food Facts to look up the product.',
  },
  {
    title: 'Product data',
    text: 'Part of the product list comes from Open Food Facts (openfoodfacts.org), available under the Open Database License (ODbL). It is filled in by volunteers, so check the label if in doubt.',
  },
  {
    title: 'Deleting your data',
    text: 'You can delete your account at any time via Profile > Delete account. This removes your account and your data from our database.',
  },
  {
    title: 'Your rights',
    text: 'You can ask to see, correct or receive a copy of your data, or object to its use. You can also file a complaint with the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).',
  },
];

export default function PrivacyScreen() {
  const styles = useStyles(makeStyles);
  useLanguage();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>{t('← Back')}</Text>
      </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('Privacy')}</Text>
        <Text style={styles.date}>{t('Last updated: 30 December 2026')}</Text>

        {SECTIONS.map((section) => (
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
