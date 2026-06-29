export interface RadioStation {
  id: string;
  nameTr: string;
  nameEn: string;
  countryTr: string;
  countryEn: string;
  flag: string;
  streamUrl: string;
  artwork: string; // emoji used as artwork placeholder
}

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'diyanet',
    nameTr: 'Diyanet Radyosu',
    nameEn: 'Diyanet Radio',
    countryTr: 'Türkiye',
    countryEn: 'Turkey',
    flag: '🇹🇷',
    streamUrl: 'https://yayin.diyanet.gov.tr/trgencradyo/yayin.m3u8',
    artwork: '🕌',
  },
  {
    id: 'saudi-quran',
    nameTr: 'Suudi Arabistan Kuran Radyosu',
    nameEn: 'Saudi Quran Radio',
    countryTr: 'Suudi Arabistan',
    countryEn: 'Saudi Arabia',
    flag: '🇸🇦',
    streamUrl: 'https://Qurango.net/radio/tarateel',
    artwork: '📖',
  },
  {
    id: 'makkah-live',
    nameTr: 'Mescid-i Haram Canlı',
    nameEn: 'Masjid Al-Haram Live',
    countryTr: 'Mekke, Suudi Arabistan',
    countryEn: 'Mecca, Saudi Arabia',
    flag: '🕋',
    streamUrl: 'https://stream.radioislam.org.za/quran',
    artwork: '🕋',
  },
  {
    id: 'madinah-live',
    nameTr: 'Mescid-i Nebevi Canlı',
    nameEn: 'Masjid An-Nabawi Live',
    countryTr: 'Medine, Suudi Arabistan',
    countryEn: 'Madinah, Saudi Arabia',
    flag: '🌙',
    streamUrl: 'https://stream.radioislam.org.za/nabawi',
    artwork: '🌙',
  },
  {
    id: 'egypt-quran',
    nameTr: 'Mısır Kuran Radyosu',
    nameEn: 'Egypt Quran Radio',
    countryTr: 'Mısır',
    countryEn: 'Egypt',
    flag: '🇪🇬',
    streamUrl: 'https://stream.radioislam.org.za/egypt_quran',
    artwork: '📜',
  },
  {
    id: 'malaysia-quran',
    nameTr: 'Malezya IKIM FM',
    nameEn: 'Malaysia IKIM FM',
    countryTr: 'Malezya',
    countryEn: 'Malaysia',
    flag: '🇲🇾',
    streamUrl: 'https://www.ikim.gov.my/v5/index.php?option=com_ikim&controller=live&task=live',
    artwork: '☪️',
  },
];
