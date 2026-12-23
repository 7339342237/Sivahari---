import { Language } from './types';

export interface Translations {
  brand: string;
  navDisplay: string;
  navVideo: string;
  navMusic: string;
  navNavigation: string;
  navGarage: string;
  connectBt: string;
  btConnected: string;
  btVirtual: string;
  layoutCluster: string;
  layoutVideo: string;
  layoutSplit: string;
  layoutNav: string;
  layoutMusic: string;
  fullscreenCast: string;
  exitFullscreen: string;
  tftBrightness: string;
  tftThemeDay: string;
  tftThemeNight: string;
  handlebarRemote: string;
  handlebarHint: string;
  rideDemo: string;
  stopDemo: string;
  videoCastTitle: string;
  videoCastDesc: string;
  uploadVideo: string;
  loadUrl: string;
  urlPlaceholder: string;
  addUrl: string;
  builtInDemos: string;
  yourVideos: string;
  castToTft: string;
  castingNow: string;
  openPip: string;
  aspectFit: string;
  showHudOverlay: string;
  bleBandwidthNoteTitle: string;
  bleBandwidthNoteBody: string;
  musicTitle: string;
  musicDesc: string;
  uploadAudio: string;
  equalizer: string;
  nowPlaying: string;
  playlist: string;
  navTitle: string;
  navDesc: string;
  startRoute: string;
  stopRoute: string;
  nextTurn: string;
  resetRoute: string;
  testCallAlert: string;
  testMsgAlert: string;
  garageTitle: string;
  garageDesc: string;
  bikeSpecs: string;
  maintenanceLog: string;
  addServiceRecord: string;
  saveSettings: string;
  btModalTitle: string;
  btScanReal: string;
  btUseVirtual: string;
  btDisconnect: string;
  btPacketLog: string;
  btNotSupported: string;
  btCustomCmd: string;
  sendCmd: string;
  clearLog: string;
  close: string;
  acceptCall: string;
  rejectCall: string;
  noFileSelected: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ta: {
    brand: 'SP125 TFT Link',
    navDisplay: 'TFT திரை',
    navVideo: 'வீடியோ காஸ்ட்',
    navMusic: 'இசை',
    navNavigation: 'வழிசெலுத்தல்',
    navGarage: 'கேரேஜ்',
    connectBt: 'புளூடூத் இணை',
    btConnected: 'இணைக்கப்பட்டது',
    btVirtual: 'சிமுலேஷன் இணைப்பு',
    layoutCluster: 'கிலஸ்டர்',
    layoutVideo: 'வீடியோ திரை',
    layoutSplit: 'பகுப்பு HUD',
    layoutNav: 'வழிசெலுத்தல்',
    layoutMusic: 'இசை',
    fullscreenCast: 'முழுத்திரை காஸ்ட்',
    exitFullscreen: 'வெளியேறு',
    tftBrightness: 'திரை பிரகாசம்',
    tftThemeDay: 'பகல்',
    tftThemeNight: 'இரவு',
    handlebarRemote: 'ஹேண்டில்பார் சுவிட்ச்',
    handlebarHint: 'மேல்/கீழ்: திரை மாற்றம் · OK: Play/Pause · Back: Trip',
    rideDemo: 'ரைடு டெமோ',
    stopDemo: 'டெமோ நிறுத்து',
    videoCastTitle: 'வீடியோ மற்றும் திரைப்பட காஸ்ட்',
    videoCastDesc: 'உங்கள் மொபைல்/கணினி வீடியோக்களை SP 125 TFT திரையில் நேரடியாக ஓட்டுங்கள்.',
    uploadVideo: 'வீடியோ / மூவி சேர்',
    loadUrl: 'வீடியோ URL',
    urlPlaceholder: 'நேரடி MP4 / WebM இணைப்பை உள்ளிடவும்...',
    addUrl: 'இணை',
    builtInDemos: 'உள்ளமைந்த டெமோ வீடியோக்கள்',
    yourVideos: 'உங்கள் வீடியோ வரிசை',
    castToTft: 'TFT-ல் ஓட்டு',
    castingNow: 'TFT-ல் ஓடுகிறது',
    openPip: 'PiP திரை',
    aspectFit: 'பட அளவு',
    showHudOverlay: 'வேக HUD மேல் காட்டு',
    bleBandwidthNoteTitle: 'புளூடூத் வன்பொருள் தகவல் (SP 125 TFT)',
    bleBandwidthNoteBody:
      'சாதாரண Honda SP 125 ஸ்டாக் Bluetooth LE firmware வழிசெலுத்தல், அழைப்பு மற்றும் இசை தகவலுக்கு மட்டுமே (குறைந்த bandwidth). இந்த ஆப் உண்மையான Web Bluetooth GATT கட்டுப்பாடு (ESP32/Raspberry Pi TFT திட்டங்களுக்கு) மற்றும் முழுத்திரை / PiP / Display Mirror வீடியோ காஸ்ட்டை ஒரே இடத்தில் வழங்குகிறது.',
    musicTitle: 'இசை மற்றும் ஆடியோ கட்டுப்பாடு',
    musicDesc: 'MP3/WAV பாடல்களை சேர்த்து TFT திரையில் Equalizer-உடன் இயக்குங்கள்.',
    uploadAudio: 'பாடல் சேர்',
    equalizer: 'ஈக்வலைசர்',
    nowPlaying: 'இப்போது ஒலிப்பது',
    playlist: 'பாடல் பட்டியல்',
    navTitle: 'வழிசெலுத்தல் மற்றும் அழைப்பு கட்டுப்பாடு',
    navDesc: 'Turn-by-turn வழிகாட்டுதல் மற்றும் Call/SMS அறிவிப்புகளை TFT திரையில் அனுப்புங்கள்.',
    startRoute: 'பயணத்தைத் தொடங்கு',
    stopRoute: 'நிறுத்து',
    nextTurn: 'அடுத்த திருப்பம்',
    resetRoute: 'மீட்டமை',
    testCallAlert: 'கால் அலர்ட் டெமோ',
    testMsgAlert: 'SMS அலர்ட் டெமோ',
    garageTitle: 'என் Honda SP 125 கேரேஜ்',
    garageDesc: 'வாகன விவரங்கள், சர்வீஸ் பதிவுகள் மற்றும் TFT திரை அமைப்புகள்.',
    bikeSpecs: 'வாகன விவரம்',
    maintenanceLog: 'சர்வீஸ் பதிவு',
    addServiceRecord: 'புதிய சர்வீஸ் சேர்',
    saveSettings: 'சேமி',
    btModalTitle: 'புளூடூத் இணைப்பு மற்றும் கட்டுப்பாடு',
    btScanReal: 'அருகிலுள்ள Bluetooth தேடு',
    btUseVirtual: 'SP125-TFT சிமுலேஷன் இயக்கு',
    btDisconnect: 'துண்டி',
    btPacketLog: 'BLE பாக்கெட் பதிவு',
    btNotSupported:
      'இந்த உலாவியில் நேரடி Web Bluetooth கிடைக்கவில்லை (Android Chrome / Desktop Chrome / Edge தேவை). இப்போது SP125-TFT சிமுலேஷன் முறையில் முழுமையாகப் பயன்படுத்தலாம்.',
    btCustomCmd: 'தனிப்பயன் GATT கட்டளை',
    sendCmd: 'அனுப்பு',
    clearLog: 'அழி',
    close: 'மூடு',
    acceptCall: 'ஏற்கவும்',
    rejectCall: 'நிராகரி',
    noFileSelected: 'வீடியோ கோப்பு தேர்ந்தெடுக்கப்படவில்லை',
  },
  en: {
    brand: 'SP125 TFT Link',
    navDisplay: 'TFT Display',
    navVideo: 'Video Cast',
    navMusic: 'Music',
    navNavigation: 'Navigation',
    navGarage: 'Garage',
    connectBt: 'Connect Bluetooth',
    btConnected: 'Connected',
    btVirtual: 'Virtual Link',
    layoutCluster: 'Cluster',
    layoutVideo: 'Video',
    layoutSplit: 'Split HUD',
    layoutNav: 'Navigation',
    layoutMusic: 'Music',
    fullscreenCast: 'Fullscreen Cast',
    exitFullscreen: 'Exit Cast',
    tftBrightness: 'Brightness',
    tftThemeDay: 'Day',
    tftThemeNight: 'Night',
    handlebarRemote: 'Handlebar Switch',
    handlebarHint: 'Up/Down: Switch layout · OK: Play/Pause · Back: Cycle trip',
    rideDemo: 'Ride Demo',
    stopDemo: 'Stop Demo',
    videoCastTitle: 'Video & Movie Casting Deck',
    videoCastDesc: 'Play local videos, movies, or direct streams directly on the SP 125 TFT display.',
    uploadVideo: 'Add Video / Movie',
    loadUrl: 'Stream URL',
    urlPlaceholder: 'Paste direct MP4 or WebM video URL...',
    addUrl: 'Add',
    builtInDemos: 'Built-in Demo Streams',
    yourVideos: 'Video Queue',
    castToTft: 'Play on TFT',
    castingNow: 'Active on TFT',
    openPip: 'Pop-out PiP',
    aspectFit: 'Aspect Fit',
    showHudOverlay: 'Speed HUD Overlay',
    bleBandwidthNoteTitle: 'Hardware & Bluetooth Note (SP 125 TFT)',
    bleBandwidthNoteBody:
      'Factory Honda SP 125 Bluetooth firmware uses low-bandwidth BLE/HFP for navigation, calls, and audio metadata rather than raw movie video streaming. This app provides genuine Web Bluetooth GATT control (ideal for ESP32 / Raspberry Pi TFT builds) plus instant full-screen and PiP video mirroring.',
    musicTitle: 'Music & Audio Deck',
    musicDesc: 'Load MP3/WAV audio files with live FFT visualizer and EQ synced to the TFT screen.',
    uploadAudio: 'Add Audio Tracks',
    equalizer: 'Equalizer',
    nowPlaying: 'Now Playing',
    playlist: 'Playlist',
    navTitle: 'Navigation & Call Alerts',
    navDesc: 'Push turn-by-turn directions and incoming call or message alerts to the TFT cluster.',
    startRoute: 'Start Route',
    stopRoute: 'Stop Route',
    nextTurn: 'Next Turn',
    resetRoute: 'Reset',
    testCallAlert: 'Test Call Alert',
    testMsgAlert: 'Test Message Alert',
    garageTitle: 'Honda SP 125 Garage',
    garageDesc: 'Vehicle profile, service maintenance log, and custom TFT display settings.',
    bikeSpecs: 'Vehicle Profile',
    maintenanceLog: 'Service Log',
    addServiceRecord: 'Add Service Entry',
    saveSettings: 'Save Settings',
    btModalTitle: 'Bluetooth Connection & GATT Control',
    btScanReal: 'Scan Real Bluetooth Device',
    btUseVirtual: 'Use SP125-TFT Virtual Link',
    btDisconnect: 'Disconnect',
    btPacketLog: 'BLE Packet Stream',
    btNotSupported:
      'Web Bluetooth is not available in this browser (requires Chrome/Edge on Android or Desktop over HTTPS). You can use full SP125-TFT Virtual Link right now.',
    btCustomCmd: 'Custom GATT Command',
    sendCmd: 'Send',
    clearLog: 'Clear',
    close: 'Close',
    acceptCall: 'Accept',
    rejectCall: 'Decline',
    noFileSelected: 'No video file selected',
  },
};
