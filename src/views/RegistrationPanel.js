import {Panel, Header} from '@enact/sandstone/Panels';
import Input from '@enact/sandstone/Input';
import Button from '@enact/sandstone/Button';
import {useState, useCallback} from 'react';
import CleartouchApiService from '../services/CleartouchApiService';
import DeviceInfoService from '../services/DeviceInfoService';

const RegistrationPanel = ({onRegistrationSuccess}) => {
  const [deviceId, setDeviceId] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState('');
  const [error, setError] = useState('');

  const handleRegistration = useCallback(async () => {
    if (!deviceId.trim()) {
      setError('Please enter a valid device ID');
      return;
    }

    setIsRegistering(true);
    setError('');
    setRegistrationStatus('Registering device...');

    try {
      // Step 1: Register the device
      const registrationResult = await CleartouchApiService.registerDevice(deviceId);

      if (!registrationResult.success) {
        throw new Error(registrationResult.error || 'Registration failed');
      }

      setRegistrationStatus('Registration successful! Fetching device info...');

      // Step 2: Get device info
      const deviceInfo = await DeviceInfoService.getDeviceInfo();
      const networkInfo = await DeviceInfoService.getNetworkInfo();

      // Combine device and network info
      const completeDeviceInfo = {
        ...deviceInfo,
        ...networkInfo,
        timestamp: new Date().toISOString()
      };

      // Step 3: Update screen registration with device info
      setRegistrationStatus('Updating device information...');
      const updateResult = await CleartouchApiService.updateScreenRegistration({
        ...completeDeviceInfo,
        device_id: deviceId // Ensure device_id is included
      });

      if (!updateResult) {
        throw new Error('Failed to update device information');
      }

      setRegistrationStatus('Registration completed successfully!');

      // Notify parent component of successful registration
      if (onRegistrationSuccess) {
        onRegistrationSuccess({
          deviceId,
          ...completeDeviceInfo,
          registrationData: registrationResult.data
        });
      }

    } catch (e) {
      console.error('Registration error:', e);
      setError(`Error: ${e.message || 'Failed to register device'}`);
      setRegistrationStatus('');
    } finally {
      setIsRegistering(false);
    }
  }, [deviceId, onRegistrationSuccess]);

  const handleDeviceIdChange = useCallback((e) => {
    setDeviceId(e.value);
  }, []);

  return (
    <Panel>
      <Header title="Device Registration" type="compact" />
      <div style={{padding: '20px'}}>
        <Input
          placeholder="Enter Device ID"
          value={deviceId}
          onChange={handleDeviceIdChange}
          disabled={isRegistering}
          style={{marginBottom: '15px'}}
        />

        <Button
          onClick={handleRegistration}
          disabled={isRegistering}
          style={{marginBottom: '15px'}}
        >
          {isRegistering ? 'Registering...' : 'Register Device'}
        </Button>

        {registrationStatus && (
          <div style={{margin: '10px 0', color: '#4CAF50'}}>
            {registrationStatus}
          </div>
        )}

        {error && (
          <div style={{margin: '10px 0', color: '#f44336'}}>
            {error}
          </div>
        )}
      </div>
    </Panel>
  );
};

export default RegistrationPanel;