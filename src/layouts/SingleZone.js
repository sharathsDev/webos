import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const SingleZone = ({ composition, mediaData }) => {
  const zone = composition.zones?.[0];
  if (!zone) return <div className="zone-error">No zone defined for single layout</div>;

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ZoneRenderer zone={zone} mediaData={mediaData} />
    </div>
  );
};

export default SingleZone;
