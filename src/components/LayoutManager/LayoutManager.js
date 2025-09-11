import {useState, useEffect, useCallback} from 'react';
import SingleZone from '../../layouts/SingleZone';
import MultiZone from '../../layouts/MultiZone';
import GridLayout from '../../layouts/GridLayout';
import TwitterLayout from '../../layouts/TwitterLayout';

const determineLayoutType = (compositionData) => {
  if (!compositionData.zones || compositionData.zones.length === 0) {
    return 'single';
  }

  const hasTwitter = compositionData.zones.some(zone => zone.type === 'twitter');
  if (hasTwitter) {
    return 'twitter';
  }

  if (compositionData.zones.length === 1) {
    return 'single';
  }

  if (compositionData.layout_type === 'grid') {
    return 'grid';
  }

  return 'multi';
};

const LayoutManager = ({composition, mediaData, twitterData}) => {
  const [currentLayout, setCurrentLayout] = useState(null);

  const renderLayout = useCallback(() => {
    const layoutType = determineLayoutType(composition);

    switch(layoutType) {
      case 'single':
        setCurrentLayout(
          <SingleZone
            composition={composition}
            mediaData={mediaData}
          />
        );
        break;
      case 'multi':
        setCurrentLayout(
          <MultiZone
            composition={composition}
            mediaData={mediaData}
          />
        );
        break;
      case 'grid':
        setCurrentLayout(
          <GridLayout
            composition={composition}
            mediaData={mediaData}
          />
        );
        break;
      case 'twitter':
        setCurrentLayout(
          <TwitterLayout
            composition={composition}
            twitterData={twitterData}
            mediaData={mediaData}
          />
        );
        break;
      default:
        setCurrentLayout(
          <div className="unsupported-layout">
            <h3>Unsupported layout type</h3>
          </div>
        );
    }
  }, [composition, mediaData, twitterData]);

  useEffect(() => {
    if (composition) {
      renderLayout();
    }
  }, [composition, renderLayout]);

  return (
    <div className="layout-manager" data-spotlight-container>
      {currentLayout}
    </div>
  );
};

export default LayoutManager;
