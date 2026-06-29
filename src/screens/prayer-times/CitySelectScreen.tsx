import React, { useMemo, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Country, State, City } from 'country-state-city';
import { useTheme } from '@/theme/ThemeContext';
import { usePrayerStore } from '@/store/prayerStore';
import { saveSelectedLocation } from '@/services/prayer/prayerCache';

type Step = 'country' | 'state' | 'city';

interface CountryItem { name: string; isoCode: string; flag: string; latitude?: string; longitude?: string; }
interface StateItem { name: string; isoCode: string; countryCode: string; latitude?: string; longitude?: string; }
interface CityItem { name: string; stateCode: string; countryCode: string; latitude?: string; longitude?: string; }

export default function CitySelectScreen() {
  const { colors, fontScale } = useTheme();
  const navigation = useNavigation();
  const { setLocation } = usePrayerStore();

  const [step, setStep] = useState<Step>('country');
  const [query, setQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryItem | null>(null);
  const [selectedState, setSelectedState] = useState<StateItem | null>(null);
  const [fallbackLat, setFallbackLat] = useState(0);
  const [fallbackLon, setFallbackLon] = useState(0);

  const allCountries = useMemo<CountryItem[]>(() => Country.getAllCountries(), []);

  const states = useMemo<StateItem[]>(() => {
    if (!selectedCountry) return [];
    return State.getStatesOfCountry(selectedCountry.isoCode).map(s => ({
      ...s,
      latitude: s.latitude ?? undefined,
      longitude: s.longitude ?? undefined,
    }));
  }, [selectedCountry]);

  const cities = useMemo<CityItem[]>(() => {
    if (!selectedCountry) return [];
    const raw = selectedState
      ? City.getCitiesOfState(selectedCountry.isoCode, selectedState.isoCode)
      : City.getCitiesOfCountry(selectedCountry.isoCode) ?? [];
    return raw.map(c => ({
      ...c,
      latitude: c.latitude ?? undefined,
      longitude: c.longitude ?? undefined,
    }));
  }, [selectedCountry, selectedState]);

  const listData: any[] = useMemo(() => {
    const q = query.toLowerCase();
    const filter = (arr: Array<{ name: string }>) =>
      q ? arr.filter(i => i.name.toLowerCase().includes(q)) : arr;
    if (step === 'country') return filter(allCountries);
    if (step === 'state') return filter(states);
    return filter(cities);
  }, [step, query, allCountries, states, cities]);

  function selectCountry(country: CountryItem) {
    setSelectedCountry(country);
    setQuery('');
    const lat = parseFloat(country.latitude ?? '0');
    const lon = parseFloat(country.longitude ?? '0');
    setFallbackLat(lat);
    setFallbackLon(lon);
    const countryStates = State.getStatesOfCountry(country.isoCode);
    setStep(countryStates.length > 0 ? 'state' : 'city');
  }

  function selectState(state: StateItem) {
    setSelectedState(state);
    setQuery('');
    const lat = parseFloat(state.latitude ?? '0') || fallbackLat;
    const lon = parseFloat(state.longitude ?? '0') || fallbackLon;
    setFallbackLat(lat);
    setFallbackLon(lon);
    setStep('city');
  }

  function selectCity(city: CityItem) {
    const lat = parseFloat(city.latitude ?? '0') || fallbackLat;
    const lon = parseFloat(city.longitude ?? '0') || fallbackLon;
    const location = {
      city: city.name,
      country: selectedCountry?.name ?? '',
      countryCode: city.countryCode,
      latitude: lat,
      longitude: lon,
      district: selectedState?.name,
    };
    saveSelectedLocation(location);
    setLocation(location);
    navigation.goBack();
  }

  function goBack() {
    setQuery('');
    if (step === 'city') {
      setSelectedState(null);
      setStep(states.length > 0 ? 'state' : 'country');
    } else if (step === 'state') {
      setSelectedCountry(null);
      setStep('country');
    } else {
      navigation.goBack();
    }
  }

  const onSelect = (item: any) => {
    if (step === 'country') selectCountry(item);
    else if (step === 'state') selectState(item);
    else selectCity(item);
  };

  const stepLabel =
    step === 'country' ? 'Ülke' :
    step === 'state' ? 'Bölge / Eyalet' : 'Şehir';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={goBack} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Geri</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontSize: 18 * fontScale }]}>
          {stepLabel} Seçin
        </Text>
      </View>

      {/* Breadcrumb */}
      {(selectedCountry || selectedState) && (
        <View style={[styles.breadcrumb, { backgroundColor: colors.surface }]}>
          <Text style={[styles.crumb, { color: colors.textMuted, fontSize: 13 * fontScale }]}>
            {selectedCountry?.flag} {selectedCountry?.name}
            {selectedState ? ` › ${selectedState.name}` : ''}
          </Text>
        </View>
      )}

      {/* Search */}
      <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          style={[styles.searchInput, { color: colors.text, fontSize: 16 * fontScale }]}
          placeholder={`${stepLabel} ara...`}
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={listData}
        keyExtractor={(item, i) => `${item.isoCode ?? item.name ?? i}`}
        initialNumToRender={30}
        maxToRenderPerBatch={30}
        windowSize={5}
        getItemLayout={(_, index) => ({ length: 52, offset: 52 * index, index })}
        ListEmptyComponent={
          <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 48, fontSize: 15 * fontScale }}>
            {query ? `"${query}" bulunamadı` : 'Liste boş'}
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, { borderBottomColor: colors.border }]}
            onPress={() => onSelect(item)}
          >
            {item.flag && (
              <Text style={styles.flag}>{item.flag}</Text>
            )}
            <Text style={[styles.rowText, { color: colors.text, fontSize: 16 * fontScale }]}>
              {item.name}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1,
  },
  backBtn: { marginRight: 12 },
  backText: { fontSize: 16, fontWeight: '600' },
  title: { fontWeight: '700' },
  breadcrumb: { paddingHorizontal: 16, paddingVertical: 8 },
  crumb: { fontWeight: '500' },
  searchBox: { margin: 12, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14 },
  searchInput: { height: 44 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, height: 52, borderBottomWidth: 1, gap: 10,
  },
  flag: { fontSize: 20 },
  rowText: { flex: 1 },
});
