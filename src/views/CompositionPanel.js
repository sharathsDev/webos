import {useEffect, useState, useCallback} from 'react';
import CleartouchApiService from '../services/CleartouchApiService';
import LayoutManager from '../components/LayoutManager/LayoutManager';
import Button from '@enact/sandstone/Button';

const extractMediaIds = (compositionData) => {
  const mediaIds = [];
  if (compositionData.zones) {
    compositionData.zones.forEach(zone => {
      if (zone.media_id) {
        mediaIds.push(zone.media_id);
      }
    });
  }
  return mediaIds;
};

const extractTwitterMediaIds = (compositionData) => {
  const twitterIds = [];
  if (compositionData.zones) {
    compositionData.zones.forEach(zone => {
      if (zone.type === 'twitter' && zone.media_id) {
        twitterIds.push(zone.media_id);
      }
    });
  }
  return twitterIds;
};

const CompositionPanel = ({onNavigateBack}) => {
  const [composition, setComposition] = useState(null);
  const [mediaData, setMediaData] = useState({});
  const [twitterData, setTwitterData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadMediaData = useCallback(async (compositionData) => {
    const mediaPromises = [];
    const mediaIds = extractMediaIds(compositionData);

    mediaIds.forEach(mediaId => {
      mediaPromises.push(
        CleartouchApiService.getMediaDetails(mediaId)
      );
    });

    const twitterMediaIds = extractTwitterMediaIds(compositionData);
    if (twitterMediaIds.length > 0) {
      mediaPromises.push(
        CleartouchApiService.getTwitterData(twitterMediaIds[0])
      );
    }

    const results = await Promise.all(mediaPromises);

    const mediaMap = {};
    results.forEach((result, index) => {
      if (result.success) {
        if (index < mediaIds.length) {
          mediaMap[mediaIds[index]] = result.data;
        } else {
          setTwitterData(result.data);
        }
      }
    });

    setMediaData(mediaMap);
  }, []);

  const loadCompositionData = useCallback(async () => {
    try {
      const statusResult = await CleartouchApiService.checkCompositionStatus();

      if (statusResult.success && statusResult.data.composition_id) {
        const compositionResult = await CleartouchApiService.getCompositionDetailsById(
          statusResult.data.composition_id
        );

        if (compositionResult.success) {
          setComposition(compositionResult.data);
          await loadMediaData(compositionResult.data);
        }
      }
    } catch (error) {
      console.error('Error loading composition data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [loadMediaData]);

  useEffect(() => {
    loadCompositionData();

    const interval = setInterval(loadCompositionData, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [loadCompositionData]);

  if (isLoading) {
    return <div className="loading">Loading composition...</div>;
  }

  if (!composition) {
    return (
      <div className="no-composition">
        <h3>No composition available</h3>
        <Button onClick={onNavigateBack}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="composition-panel">
      <LayoutManager
        composition={composition}
        mediaData={mediaData}
        twitterData={twitterData}
      />
    </div>
  );
};

export default CompositionPanel;