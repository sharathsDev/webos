import {useState, useEffect, useCallback} from 'react';
import kind from '@enact/core/kind';
import {Panel, Header} from '@enact/sandstone/Panels';
import Button from '@enact/sandstone/Button';
import Item from '@enact/sandstone/Item';

import CleartouchApiService from '../services/CleartouchApiService';

const MainPanelBase = ({deviceInfo, onNavigateToComposition, ...rest}) => {
  const [screenDetails, setScreenDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadScreenData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [, detailsResult] = await Promise.all([
        CleartouchApiService.checkCompositionStatus(),
        CleartouchApiService.getScreenDetails()
      ]);

      if (detailsResult.success) {
        setScreenDetails(detailsResult.data);
      }

    } catch (error) {
      console.error('Error loading screen data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadScreenData();
    const interval = setInterval(loadScreenData, 60000); // Every minute
    return () => clearInterval(interval);
  }, [loadScreenData]);

  const handleStartComposition = useCallback(() => {
    if (screenDetails?.data?.composition_id) {
      onNavigateToComposition();
    }
  }, [screenDetails, onNavigateToComposition]);

  return (
    <Panel {...rest}>
      <Header
        title="Cleartouch Digital Signage"
        type="compact"
        titleBelow="Device Management Console"
      />
      <div className="main-panel">
        <div className="device-info-section">
          <h3>Device Information</h3>
          <Item>Device ID: {deviceInfo?.deviceId}</Item>
          <Item>Screen ID: {CleartouchApiService.randomNumber}</Item>
          <Item>Status: {screenDetails?.data?.status === 1 ? 'Active' : 'Inactive'}</Item>
        </div>

        <div className="composition-section">
          <h3>Composition Status</h3>
          {screenDetails?.data?.composition_id ? (
            <>
              <Item>Composition ID: {screenDetails.data.composition_id}</Item>
              <Item>Layout Type: {screenDetails.data.layout_type}</Item>
              <Item>Orientation: {screenDetails.data.orientation}</Item>
              <Button
                onClick={handleStartComposition}
                data-spotlight-default
              >
                Start Composition Display
              </Button>
            </>
          ) : (
            <Item>No composition assigned</Item>
          )}
        </div>

        <div className="actions-section">
          <Button onClick={loadScreenData} disabled={isLoading}>
            {isLoading ? 'Refreshing...' : 'Refresh Status'}
          </Button>
        </div>
      </div>
    </Panel>
  );
};

const MainPanel = kind({
  name: 'MainPanel',
  propTypes: {
    deviceInfo: {
      deviceId: String,
      modelName: String,
      firmwareVersion: String,
      serialNumber: String,
      ipAddress: String,
      macAddress: String
    },
    onNavigateToComposition: Function
  },
  render: (props) => <MainPanelBase {...props} />
});

export default MainPanel;
