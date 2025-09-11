class CleartouchApiService {
  static BASE_URL = 'https://demo.cleartouchmedia.com/api';
  static bearerToken = null;
  static deviceId = null;
  static randomNumber = null;

  static setAuthData(token, deviceId, randomNumber) {
    this.bearerToken = token;
    this.deviceId = deviceId;
    this.randomNumber = randomNumber;
    if (typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem('bearer_token', token);
      window.localStorage.setItem('device_id', deviceId);
      window.localStorage.setItem('random_number', randomNumber);
    }
  }

  static loadAuthData() {
    if (typeof window.localStorage !== 'undefined') {
      this.bearerToken = window.localStorage.getItem('bearer_token');
      this.deviceId = window.localStorage.getItem('device_id');
      this.randomNumber = window.localStorage.getItem('random_number');
    }
  }

  static clearAuthData() {
    this.bearerToken = null;
    this.deviceId = null;
    this.randomNumber = null;
    if (typeof window.localStorage !== 'undefined') {
      window.localStorage.removeItem('bearer_token');
      window.localStorage.removeItem('device_id');
      window.localStorage.removeItem('random_number');
    }
  }

  static async registerDevice(deviceId) {
    try {
      const response = await fetch(`${this.BASE_URL}/screenRegiToken`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          device_id: deviceId
        })
      });

      const data = await response.json();

      if (data.status === 1) {
        this.setAuthData(data.bearer_token, deviceId, data.random_number);
        return { success: true, data };
      } else {
        return { success: false, error: data.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message };
    }
  }

  static async updateScreenRegistration(deviceInfo) {
    if (!this.bearerToken) {
      throw new Error('No bearer token available. Please register the device first.');
    }

    try {
      const response = await fetch(`${this.BASE_URL}/updateScreenRegiToken`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.bearerToken}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          device_id: this.deviceId,
          device_token: 'N/A', // Not available from WebOS
          device_model: deviceInfo.modelName,
          device_os: 'WebOS',
          device_manufacturer: 'LG',
          apk_version: '1.0.0',
          sdk_version: deviceInfo.firmwareVersion,
          private_ip: deviceInfo.ipAddress,
          public_ip: 'N/A', // Not easily available
          screen_id: this.randomNumber,
          mac_address: deviceInfo.macAddress
        })
      });

      const data = await response.json();
      return { success: data.status === 1, data };
    } catch (error) {
      console.error('Update registration error:', error);
      return { success: false, error: error.message };
    }
  }

  static async checkCompositionStatus() {
    if (!this.bearerToken) throw new Error('Not authenticated');
    const result= this._postRequest('/compositionStatusCheck', { device_id: this.deviceId });
    return result;
  }

  static async getScreenDetails() {
    if (!this.bearerToken) throw new Error('Not authenticated');
    const result= this._postRequest('/screenDetailsBydeviceId', { device_id: this.deviceId });
    return result;
  }

  static async getCompositionDetailsById(compositionId) {
    if (!this.bearerToken) throw new Error('Not authenticated');
    const result= this._postRequest('/compositionDetailsById', { composition_id: compositionId });
    console.log('Composition details:', result);
    return result;
  }

  static async getMediaDetails(mediaId) {
    if (!this.bearerToken) throw new Error('Not authenticated');
    const result= this._postRequest('/mediaDetailsByMediaId', { media_id: mediaId });
    console.log('Media details:', result);
    return result;
  }

  static async getTwitterData(mediaId) {
    if (!this.bearerToken) throw new Error('Not authenticated');
    const result= this._postRequest('/getTwitterApiData', { media_id: mediaId });
    return result;
  }

  static async sendDeviceStatus(status) {
    if (!this.bearerToken) throw new Error('Not authenticated');
    const result= this._postRequest('/devicestatuschk', { device_id: this.deviceId, status });
    return result;
  }

  static async _postRequest(endpoint, body) {
    console.log('Making API request to:', endpoint, 'with body:', body);
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.bearerToken}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(body)
      });

      const data = await response.json();
      if (response.ok && data.status === 1) {
        return { success: true, data };
      } else {
        return { success: false, error: data.message || `Request failed for ${endpoint}` };
      }
    } catch (error) {
      console.error(`API error for ${endpoint}:`, error);
      return { success: false, error: error.message };
    }
  }
}

export default CleartouchApiService;
