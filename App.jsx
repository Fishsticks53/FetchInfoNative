const React = require('react');
const {useEffect, useState} = React;
const {
  FlatList,
  NativeModules,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} = require('react-native');

const NativeDeviceInfo = NativeModules.NativeDeviceInfo;

function safeValue(value) {
  if (value === undefined || value === null) {
    return 'Unavailable';
  }

  const normalized = String(value).trim();
  return normalized.length > 0 ? normalized : 'Unavailable';
}

function formatBytes(value) {
  if (typeof value !== 'number' || Number.isNaN(value) || value <= 0) {
    return 'Unavailable';
  }

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = value;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function getFallbackInfo() {
  const isIOS = Platform.OS === 'ios';
  return {
    model: isIOS ? Platform.constants?.interfaceIdiom ?? 'Unavailable' : Platform.constants?.Model ?? 'Unavailable',
    brand: isIOS ? 'Apple' : Platform.constants?.Brand ?? 'Unavailable',
    manufacturer: isIOS ? 'Apple' : Platform.constants?.Manufacturer ?? 'Unavailable',
    deviceType: isIOS ? Platform.constants?.interfaceIdiom ?? 'Unavailable' : 'Unavailable',
    systemName: Platform.OS,
    systemVersion: Platform.Version,
    appName: 'FetchInfoNative',
    appVersion: 'Unavailable',
    buildNumber: 'Unavailable',
    readableVersion: 'Unavailable',
    emulator: String(Platform.constants?.isTesting ?? false),
    abis: 'Unavailable',
    ram: 'Unavailable',
    totalStorage: 'Unavailable',
    freeStorage: 'Unavailable',
  };
}

function App() {
  const [deviceInfo, setDeviceInfo] = useState(getFallbackInfo());

  useEffect(() => {
    let isMounted = true;

    async function loadInfo() {
      try {
        if (!NativeDeviceInfo || typeof NativeDeviceInfo.getInfo !== 'function') {
          return;
        }

        const info = await NativeDeviceInfo.getInfo();
        if (isMounted && info) {
          setDeviceInfo((current) => ({
            ...current,
            ...info,
          }));
        }
      } catch (_) {
        return;
      }
    }

    loadInfo();
    return () => {
      isMounted = false;
    };
  }, []);

  const deviceFields = [
    {key: 'model', label: 'Model', value: safeValue(deviceInfo.model)},
    {key: 'brand', label: 'Brand', value: safeValue(deviceInfo.brand)},
    {key: 'manufacturer', label: 'Manufacturer', value: safeValue(deviceInfo.manufacturer)},
    {key: 'deviceType', label: 'Device Type', value: safeValue(deviceInfo.deviceType)},
    {key: 'systemName', label: 'System Name', value: safeValue(deviceInfo.systemName)},
    {key: 'systemVersion', label: 'OS Version', value: safeValue(deviceInfo.systemVersion)},
    {key: 'appName', label: 'App Name', value: safeValue(deviceInfo.appName)},
    {key: 'appVersion', label: 'App Version', value: safeValue(deviceInfo.appVersion)},
    {key: 'buildNumber', label: 'Build Number', value: safeValue(deviceInfo.buildNumber)},
    {key: 'readableVersion', label: 'Readable Version', value: safeValue(deviceInfo.readableVersion)},
    {key: 'emulator', label: 'Is Emulator', value: safeValue(deviceInfo.emulator)},
    {key: 'abis', label: 'Supported ABIs', value: safeValue(deviceInfo.abis)},
    {key: 'ram', label: 'RAM', value: safeValue(deviceInfo.ram)},
    {key: 'totalStorage', label: 'Total Storage', value: safeValue(deviceInfo.totalStorage)},
    {key: 'freeStorage', label: 'Free Storage', value: safeValue(deviceInfo.freeStorage)},
  ];

  return (
    <>
      <StatusBar barStyle="light-content" />
      <AppScreen deviceFields={deviceFields} />
    </>
  );
}

function AppScreen({deviceFields}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Device Info</Text>
        <Text style={styles.subtitle}>
          Safe, permission-free device details collected locally with native platform APIs.
        </Text>

        <FlatList
          data={deviceFields}
          keyExtractor={(item) => item.key}
          renderItem={({item}) => (
            <View style={styles.row}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B1220',
  },
  container: {
    flex: 1,
    backgroundColor: '#0B1220',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 8,
  },
  row: {
    backgroundColor: '#111827',
    borderColor: '#1F2937',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  label: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  value: {
    color: '#F8FAFC',
    fontSize: 16,
    lineHeight: 22,
  },
  separator: {
    height: 12,
  },
});

module.exports = App;
module.exports.default = App;
