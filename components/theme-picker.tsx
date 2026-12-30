import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { t, useLanguage } from '../lib/i18n';
import { Colors, setTheme, Theme, useStyles, useTheme } from '../lib/theme';

const OPTIONS: { id: Theme; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
];

export function ThemePicker() {
  useLanguage();
  const theme = useTheme();
  const styles = useStyles(makeStyles);

  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={[styles.button, theme === option.id && styles.selected]}
          onPress={() => setTheme(option.id)}
        >
          <Text style={[styles.text, theme === option.id && styles.textSelected]}>{t(option.label)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 16 },
    button: { backgroundColor: colors.secondary, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 20 },
    selected: { backgroundColor: '#22C55E' },
    text: { color: colors.text, fontSize: 14, fontWeight: 'bold' },
    textSelected: { color: '#FFFFFF' },
  });
