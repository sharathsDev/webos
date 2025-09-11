class DeviceInfoService {
  async getDeviceInfo() {
    return new Promise((resolve) => {
      if (window.PalmServiceBridge) {
        const request = new window.PalmServiceBridge.Request({
          service: 'luna://com.webos.service.tv.systemproperty',
          method: 'getSystemInfo',
          parameters: {},
          onSuccess: (result) => {
            resolve({
              modelName: result.modelName || 'WebOS TV',
              firmwareVersion: result.firmwareVersion || 'Unknown',
              serialNumber: result.serialNumber || 'Unknown',
              deviceId: result.deviceId || `webos-${Date.now()}`
            });
          },
          onFailure: () => {
            // Fallback device info
            resolve(this.getFallbackDeviceInfo());
          }
        });
        request.send();
      } else {
        // Fallback for non-webOS environments (development)
        resolve(this.getFallbackDeviceInfo());
      }
    });
  }

  async getNetworkInfo() {
    return new Promise((resolve) => {
      if (window.PalmServiceBridge) {
        const request = new window.PalmServiceBridge.Request({
          service: 'luna://com.webos.service.connectionmanager',
          method: 'getstatus',
          parameters: {},
          onSuccess: (result) => {
            resolve({
              isConnected: result.isConnected || false,
              ipAddress: result.ipAddress || 'Unknown',
              macAddress: (result.wired?.macAddress || result.wifi?.macAddress || 'Unknown')
            });
          },
          onFailure: () => {
            resolve({
              isConnected: true,
              ipAddress: 'Unknown',
              macAddress: 'Unknown'
            });
          }
        });
        request.send();
      } else {
        // Fallback for non-webOS environments
        resolve({
          isConnected: true,
          ipAddress: '127.0.0.1',
          macAddress: '00:00:00:00:00:00'
        });
      }
    });
  }

  getFallbackDeviceInfo() {
    return {
      modelName: 'WebOS TV',
      firmwareVersion: 'Development',
      serialNumber: 'DEV-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      deviceId: 'dev-' + Math.random().toString(36).substr(2, 9)
    };
  }
}

export default new DeviceInfoService();
