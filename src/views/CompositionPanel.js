import { useEffect, useState, useCallback } from 'react';
import CleartouchApiService from '../services/CleartouchApiService';
import LayoutManager from '../components/LayoutManager/LayoutManager';
import Button from '@enact/sandstone/Button';

const processCompositionData = (mediaList) => {
  if (!mediaList || mediaList.length === 0) {
    return null;
  }
  
  console.log('mediaList==>', mediaList);
  console.log('mediaList length==>', mediaList.length);
  // Assume layout and composition_id are the same for all items.
  const firstItem = mediaList[0];
  const layoutType = firstItem.layout_type;
  const compositionId = firstItem.composition_id;

  const zones = mediaList.reduce((acc, mediaItem) => {
    console.log('mediaItem==>', mediaItem);
    const zone = mediaItem.zone_type;
    if (!acc[zone]) {
      acc[zone] = [];
    }
    acc[zone].push(mediaItem);
    return acc;
  }, {});

  // Sort media within each zone by its position
  for (const zone in zones) {
    zones[zone].sort((a, b) => a.composition_position - b.composition_position);
  }

  return {
    layout: { type: layoutType },
    composition_id: compositionId,
    zones: zones, // zones is now an object like { zone1: [...], zone2: [...] }
  };
};


const CompositionPanel = ({ onNavigateBack }) => {
  const [composition, setComposition] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCompositionData = useCallback(async () => {
    if (!isLoading) setIsLoading(true);

    try {
      const statusResult = await CleartouchApiService.checkCompositionStatus();
      if (!statusResult.success) {
        setComposition(null);
        return;
      }

      const screenDetailsResult = await CleartouchApiService.getScreenDetails();
      if (!screenDetailsResult.success || !screenDetailsResult.data?.data?.composition_id) {
        setComposition(null);
        return;
      }
      
      const compositionId = screenDetailsResult.data.data.composition_id;

      const mediaDataResult = await CleartouchApiService.getCompositionMediaData(compositionId);

      if (mediaDataResult.success && Array.isArray(mediaDataResult.data?.data)) {
        const structuredComposition = processCompositionData(mediaDataResult.data.data);
        setComposition(structuredComposition);
      } else {
        setComposition(null);
      }
    } catch (error) {
      console.error('Error loading composition data:', error);
      setComposition(null);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    loadCompositionData();
  }, []);

  if (isLoading) {
    return <div className="loading">Loading composition...</div>;
  }

  if (!composition) {
    return (
      <div className="no-composition">
        <h3>No composition available or assigned to this device.</h3>
        <Button onClick={onNavigateBack}>Back to Dashboard</Button>
      </div>
    );
  }

console.log('composition data==>', composition);
  return (
    <div className="composition-panel">
      <LayoutManager
        composition={composition}
      />
    </div>
  );
};

export default CompositionPanel;