import SingleZone from '../../layouts/SingleZone';
import MultiZone from '../../layouts/MultiZone';
import GridLayout from '../../layouts/GridLayout';


const determineLayoutType = (composition) => {
  if (!composition.zones || Object.keys(composition.zones).length === 0) {
    return 'single';
  }
  if (Object.keys(composition.zones).length === 1) {
    return 'single';
  }

  if (composition.layout?.type === 'grid') {
    return 'grid';
  }
  return 'multi';
};

const LayoutManager = ({ composition }) => {
  if (!composition) {
    return (
      <div className="unsupported-layout">
        <h3>No Composition Loaded</h3>
      </div>
    );
  }

  const layoutType = determineLayoutType(composition);

  console.log('layoutType==>', layoutType)

  switch (layoutType) {
    case 'single':
      return <SingleZone zoneMedia={Object.values(composition.zones)[0]} />;

    case 'multi':
      return <MultiZone zones={composition.zones} />;

    case 'grid':
      return <GridLayout zones={composition.zones} layout={composition.layout} />;

    default:
      return (
        <div className="unsupported-layout">
          <h3>Unsupported layout type</h3>
        </div>
      );
  }
};

export default LayoutManager;