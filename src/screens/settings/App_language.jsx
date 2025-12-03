import React, { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import '../../legacy/Screens/i18n';
import { ThemeContext } from '../../theme/ThemeProvider';

const LanguageSelector = () => {
  const { t, i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState({ name: 'English (US)', code: 'en' });
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmedLanguage, setConfirmedLanguage] = useState('English (US)');
  const { backgroundColor, color } = useContext(ThemeContext); // Access theme colors
  const languagesYouMayKnow = [
    { id: '1', name: 'English (US)', subtitle: 'English (US)', code: 'en' },
    { id: '2', name: 'हिंदी', subtitle: 'Hindi', code: 'hi' },
    { id: '3', name: 'తెలుగు', subtitle: 'Telugu', code: 'te' },
    { id: '4', name: 'தமிழ்', subtitle: 'Tamil', code: 'ta' },
  ];

  const allLanguages = [
    ...languagesYouMayKnow,
    { id: '5', name: 'Af-Soomaali', subtitle: 'Somali', code: 'so' },
    { id: '6', name: 'Afrikaans', subtitle: 'Afrikaans', code: 'af' },
    { id: '7', name: 'Azərbaycanca', subtitle: 'Azerbaijani', code: 'az' },
    { id: '8', name: 'Bahasa Indonesia', subtitle: 'Indonesian', code: 'id' },
    { id: '9', name: 'Bahasa Melayu', subtitle: 'Malay', code: 'ms' },
    { id: '10', name: 'Basa Jawa', subtitle: 'Javanese', code: 'jv' },
    { id: '11', name: 'English (EN)', subtitle: 'English', code: 'en' },
    { id: '12', name: 'Français (FR)', subtitle: 'French', code: 'fr' },
  ];

  const filterLanguages = languageList => {
    return languageList.filter(
      lang =>
        lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.subtitle.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  };

  const handleLanguageSelect = language => {
    setSelectedLanguage(language);
  };

  const handleSaveLanguage = () => {
    i18n.changeLanguage(selectedLanguage.code);
    setConfirmedLanguage(selectedLanguage.name);
  };

  const renderLanguageItem = ({ item }) => (
    <TouchableOpacity style={styles.languageItem} onPress={() => handleLanguageSelect(item)}>
      <View style={styles.languageTextContainer}>
        <Text style={[styles.languageName, { color: color }]}>{[item.name]}</Text>
        <Text style={[styles.languageSubtitle, { color: color }]}>{item.subtitle}</Text>
      </View>
      <View style={styles.radioCircle}>
        {selectedLanguage.name === item.name && <View style={styles.selectedRadio} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Text style={[styles.header, { color }]}>
        {t('account_and_app_language').split('_').join(' ').toUpperCase()}
      </Text>
      <TextInput
        style={styles.searchInput}
        placeholder={t('search_languages').split('_').join(' ').toUpperCase()}
        // placeholderTextColor={color}
        placeholderTextColor={'black'}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <Text style={[styles.sectionHeader, { color }]}>
        {t('languages_you_may_know').split('_').join(' ').toUpperCase()}
      </Text>
      <FlatList
        data={filterLanguages(languagesYouMayKnow)}
        renderItem={renderLanguageItem}
        keyExtractor={item => item.id}
      />

      <Text style={[styles.sectionHeader, { color }]}>
        {t('all_languages').split('_').join(' ').toUpperCase()}
      </Text>
      <FlatList
        data={filterLanguages(allLanguages)}
        renderItem={renderLanguageItem}
        keyExtractor={item => item.id}
      />

      <TouchableOpacity style={styles.saveButton} onPress={handleSaveLanguage}>
        <Text style={styles.saveButtonText}>{t('save')}</Text>
      </TouchableOpacity>

      <Text style={styles.confirmedLanguageText}>
        {t('current_language').split('_').join(' ').toUpperCase()}: {confirmedLanguage}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    color: 'black',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  languageTextContainer: {
    flexDirection: 'column',
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '500',
  },
  languageSubtitle: {
    fontSize: 14,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#00A2E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  selectedRadio: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#00A2E8',
  },
  saveButton: {
    backgroundColor: '#00A2E8',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmedLanguageText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default LanguageSelector;
