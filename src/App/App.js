import {useState, useEffect, useCallback} from 'react';
import kind from '@enact/core/kind';
import ThemeDecorator from '@enact/sandstone/ThemeDecorator';
import Panels from '@enact/sandstone/Panels';

import MainPanel from '../views/MainPanel';
import RegistrationPanel from '../views/RegistrationPanel';
import CompositionPanel from '../views/CompositionPanel';
import DeviceInfoService from '../services/DeviceInfoService';
import CleartouchApiService from '../services/CleartouchApiService';

import css from './App.module.css';

const AppBase = (props) => {
  const [view, setView] = useState('loading');
  const [deviceInfo, setDeviceInfo] = useState(null);
  useEffect(() => {
    const checkRegistration = async () => {
      CleartouchApiService.loadAuthData();
      if (CleartouchApiService.bearerToken) {
        // Validate the token by making an API call
        const detailsResult = await CleartouchApiService.getScreenDetails();
        if (detailsResult.success) {
          console.log('Screen details:', detailsResult.data);
          const info = await DeviceInfoService.getDeviceInfo();
          setDeviceInfo({ ...info, deviceId: CleartouchApiService.deviceId });
          setView('main');
          console.log('Device info:', deviceInfo);
          console.log('View:', view);
        } else {
          // Token is invalid, clear it and go to registration
          CleartouchApiService.clearAuthData();
          setView('registration');
        }
      } else {
        setView('registration');
      }
    };

    checkRegistration();
  }, []);

  const handleRegistrationSuccess = useCallback((registrationData) => {
    setDeviceInfo(registrationData);
    setView('main');
  }, []);

  const handleNavigateToComposition = useCallback(() => {
    setView('composition');
  }, []);

  const handleNavigateBack = useCallback(() => {
    setView('main');
  }, []);

  const renderView = () => {
    switch (view) {
      case 'registration':
        return <RegistrationPanel onRegistrationSuccess={handleRegistrationSuccess} />;
      case 'main':
        return <MainPanel deviceInfo={deviceInfo} onNavigateToComposition={handleNavigateToComposition} />;
      case 'composition':
        return <CompositionPanel deviceInfo={deviceInfo} onNavigateBack={handleNavigateBack} />;
      default:
        return <div>Loading...</div>;
    }
  };

  return (
    <div {...props}>
      <Panels>
        {renderView()}
      </Panels>
    </div>
  );
};

const App = kind({
  name: 'App',
  styles: {
    css,
    className: 'app'
  },
  render: (props) => <AppBase {...props} />
});

export default ThemeDecorator(App);
export { AppBase };
