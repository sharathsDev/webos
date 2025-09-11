import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const TwitterLayout = ({ composition, twitterData, mediaData }) => {
  const zones = composition.zones || [];
  const twitterZone = zones.find(zone => zone.type === 'twitter');
  const otherZones = zones.filter(zone => zone.type !== 'twitter');

  return (
    <div style={{ display: 'flex', flexDirection: 'row', width: '100%', height: '100%' }}>
      <div style={{ flex: 3, position: 'relative' }}>
        {otherZones.map((zone) => (
          <ZoneRenderer key={zone.id} zone={zone} mediaData={mediaData} />
        ))}
      </div>
      {twitterZone && (
        <div style={{ flex: 1, position: 'relative' }}>
          <ZoneRenderer zone={twitterZone} twitterData={twitterData} />
        </div>
      )}
    </div>
  );
};

export default TwitterLayout;
