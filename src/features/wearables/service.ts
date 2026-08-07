export interface WearableConnection {
  connected: boolean;
  provider: string | null;
  lastSync?: string;
  hrvAvailable: boolean;
}

export async function getWearableStatus(): Promise<WearableConnection> {
  return {
    connected: false,
    provider: null,
    hrvAvailable: false,
  };
}

export async function connectWearable(_provider: string): Promise<WearableConnection> {
  // Placeholder — real SDK integration (Apple Health, Oura, etc.) goes here
  return {
    connected: false,
    provider: _provider,
    hrvAvailable: false,
  };
}

export function getNauseaEarlyWarning(_hrvTrend: number[]): {
  detected: boolean;
  message: string;
} {
  return {
    detected: false,
    message: 'Wearable integration coming soon — HRV-based early nausea detection will appear here.',
  };
}
