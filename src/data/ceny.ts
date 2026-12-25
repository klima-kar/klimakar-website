/** Prices quoted on more than one page. Refrigerant service, repairs and labour stand only on /cennik/. */
export const prices = {
  acServiceFrom: '250 zł',
  acDiagnostics: '250 zł',
  securedAccess: '100 zł',
  tunap: '250 zł',
  ultrasonic: '150 zł',
  heaterDiagnostics: '250 zł',
  heaterInstallFrom: '6500 zł',
  easyStartWebYearly: '129 zł',
} as const;

export const tunapRow = {
  service: 'Dezynfekcja TUNAP — preparat podajemy lancą natryskową bezpośrednio na parownik',
  price: prices.tunap,
};

export const ultrasonicRow = {
  service: 'Dezynfekcja chemiczna metodą ultradźwiękową — preparat rozpylamy urządzeniem ultradźwiękowym w postaci mgiełki, przy włączonym nawiewie',
  price: prices.ultrasonic,
};
