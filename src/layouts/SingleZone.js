import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const SingleZone = ({ zoneMedia }) => {
  if (!zoneMedia || zoneMedia.length === 0) {
    return <div className="zone-error">No media defined for this zone.</div>;
  }

  // The ZoneRenderer now receives the array of media items directly.
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ZoneRenderer zoneMedia={zoneMedia} />
    </div>
  );
};

export default SingleZone;