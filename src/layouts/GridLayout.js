import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const GridLayout = ({ composition, mediaData }) => {
  const zones = composition.zones || [];
  const { rows = 2, columns = 2 } = composition.layout || {};

  const gridStyle = {
    display: 'grid',
    gridTemplateRows: `repeat(${rows}, 1fr)`,
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    width: '100%',
    height: '100%',
    gap: '5px'
  };

  return (
    <div style={gridStyle}>
      {zones.map((zone) => (
        <div key={zone.id} style={{ position: 'relative' }}>
          <ZoneRenderer zone={zone} mediaData={mediaData} />
        </div>
      ))}
    </div>
  );
};

export default GridLayout;
