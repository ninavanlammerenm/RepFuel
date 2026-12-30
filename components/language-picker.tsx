import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Language, setLanguage, useLanguage } from '../lib/i18n';
import { Colors, useStyles } from '../lib/theme';

const OPTIONS: { id: Language; label: string }[] = [
  { id: 'nl', label: 'Nederlands' },
  { id: 'en', label: 'English' },
];

export function LanguagePicker() {
  const styles = useStyles(makeStyles);
  const language = useLanguage();

  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={[styles.button, language === option.id && styles.selected]}
          onPress={() => setLanguage(option.id)}
        >
          <Text style={[styles.text, language === option.id && styles.textSelected]}>{option.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  textSelected: { color: '#FFFFFF' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 16 },
  button: { backgroundColor: colors.secondary, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 20 },
  selected: { backgroundColor: '#22C55E' },
  text: { color: colors.text, fontSize: 14, fontWeight: 'bold' },
});
