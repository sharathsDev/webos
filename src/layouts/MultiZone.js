import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const MultiZone = ({ composition, mediaData }) => {
  const zones = composition.zones || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'row', width: '100%', height: '100%' }}>
      {zones.map((zone) => (
        <div key={zone.id} style={{ flex: zone.size || 1, position: 'relative' }}>
          <ZoneRenderer zone={zone} mediaData={mediaData} />
        </div>
      ))}
    </div>
  );
};

export default MultiZone;
