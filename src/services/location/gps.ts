import * as Location from 'expo-location';
import axios from 'axios';
import { Location as AppLocation } from '@/types/prayer';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentCoords(): Promise<{ latitude: number; longitude: number }> {
  const loc = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<{ city: string; country: string; countryCode: string }> {
  try {
    const res = await axios.get(NOMINATIM_URL, {
      params: { lat: latitude, lon: longitude, format: 'json', 'accept-language': 'tr' },
      headers: { 'User-Agent': 'VakitliApp/1.0' },
      timeout: 8000,
    });
    const addr = res.data.address ?? {};
    const city =
      addr.city ?? addr.town ?? addr.county ?? addr.province ?? addr.state ?? '';
    const country = addr.country ?? '';
    const countryCode = (addr.country_code ?? 'TR').toUpperCase();
    return { city, country, countryCode };
  } catch {
    return { city: '', country: '', countryCode: 'TR' };
  }
}

export async function getFullLocation(): Promise<AppLocation | null> {
  const granted = await requestLocationPermission();
  if (!granted) return null;
  const { latitude, longitude } = await getCurrentCoords();
  const { city, country, countryCode } = await reverseGeocode(latitude, longitude);
  return { latitude, longitude, city, country, countryCode };
}
