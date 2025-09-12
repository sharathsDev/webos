import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const GridLayout = ({ zones, layout }) => {
  if (!zones) return null;

  const { rows = 2, columns = 2 } = layout || {};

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
      {Object.entries(zones).map(([zoneName, zoneMedia]) => (
        <div key={zoneName} style={{ position: 'relative' }}>
          <ZoneRenderer zoneMedia={zoneMedia} />
        </div>
      ))}
    </div>
  );
};

export default GridLayout;