// Web Bluetooth API helper for connecting to SP 125 compatible BLE controllers
// (ESP32 / Raspberry Pi / Arduino TFT displays, Nordic UART, HM-10, or generic GATT peripherals)

export const KNOWN_BLE_SERVICES = {
  GENERIC_ACCESS: '00001800-0000-1000-8000-00805f9b34f7',
  DEVICE_INFO: '0000180a-0000-1000-8000-00805f9b34f7',
  BATTERY: '0000180f-0000-1000-8000-00805f9b34f7',
  NORDIC_UART_SERVICE: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  NORDIC_UART_TX: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
  NORDIC_UART_RX: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',
  HM10_SERVICE: '0000ffe0-0000-1000-8000-00805f9b34f7',
  HM10_CHAR: '0000ffe1-0000-1000-8000-00805f9b34f7',
};

export interface BleConnectionResult {
  supported: boolean;
  deviceName: string;
  deviceId: string;
  writableChar: any | null;
  device: any | null;
  servicesFound: string[];
  error?: string;
}

export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator && typeof (navigator as any).bluetooth?.requestDevice === 'function';
}

export async function requestAndConnectBleDevice(): Promise<BleConnectionResult> {
  if (!isWebBluetoothSupported()) {
    return {
      supported: false,
      deviceName: '',
      deviceId: '',
      writableChar: null,
      device: null,
      servicesFound: [],
      error: 'Web Bluetooth API is not supported in this browser.',
    };
  }

  try {
    const bt = (navigator as any).bluetooth;
    const device = await bt.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        KNOWN_BLE_SERVICES.GENERIC_ACCESS,
        KNOWN_BLE_SERVICES.DEVICE_INFO,
        KNOWN_BLE_SERVICES.BATTERY,
        KNOWN_BLE_SERVICES.NORDIC_UART_SERVICE,
        KNOWN_BLE_SERVICES.HM10_SERVICE,
      ],
    });

    const server = await device.gatt?.connect();
    const servicesFound: string[] = [];
    let writableChar: any | null = null;

    if (server) {
      try {
        const services = await server.getPrimaryServices();
        for (const svc of services) {
          servicesFound.push(svc.uuid);
          if (!writableChar) {
            try {
              const chars = await svc.getCharacteristics();
              for (const ch of chars) {
                if (ch.properties?.write || ch.properties?.writeWithoutResponse) {
                  writableChar = ch;
                  break;
                }
              }
            } catch {
              // Some services disallow characteristic enumeration
            }
          }
        }
      } catch {
        // Fallback: try Nordic UART directly
        try {
          const uart = await server.getPrimaryService(KNOWN_BLE_SERVICES.NORDIC_UART_SERVICE);
          servicesFound.push(uart.uuid);
          writableChar = await uart.getCharacteristic(KNOWN_BLE_SERVICES.NORDIC_UART_TX);
        } catch {
          // Device connected without exposed custom UART service
        }
      }
    }

    return {
      supported: true,
      deviceName: device.name || 'SP125 BLE Device',
      deviceId: device.id || 'ble-device',
      writableChar,
      device,
      servicesFound,
    };
  } catch (err: any) {
    const message = err?.message || 'Bluetooth pairing cancelled or failed.';
    return {
      supported: true,
      deviceName: '',
      deviceId: '',
      writableChar: null,
      device: null,
      servicesFound: [],
      error: message,
    };
  }
}

export async function writeBleUtf8(writableChar: any | null, text: string): Promise<number> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text + '\n');
  if (writableChar) {
    try {
      if (typeof writableChar.writeValueWithoutResponse === 'function' && writableChar.properties?.writeWithoutResponse) {
        await writableChar.writeValueWithoutResponse(data);
      } else {
        await writableChar.writeValue(data);
      }
    } catch {
      // Ignore transient BLE GATT busy errors
    }
  }
  return data.byteLength;
}

export function formatPacketTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
