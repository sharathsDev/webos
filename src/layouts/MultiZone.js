import ZoneRenderer from '../components/ZoneRenderer/ZoneRenderer';

const MultiZone = ({ zones }) => {
  console.log('Actual zones data:', JSON.stringify(zones, null, 2));
  
  if (!zones || Object.keys(zones).length === 0) return null;
  
  const zoneEntries = Object.entries(zones);
  const zoneCount = zoneEntries.length;
  
  // Calculate optimal layout based on zone count
  const getLayoutStyles = (count) => {
    if (count === 1) {
      return {
        container: { 
          display: 'flex', 
          width: '100%', 
          height: '100%' 
        },
        item: { 
          width: '100%', 
          height: '100%' 
        }
      };
    } else {
      // For 2 or more zones, use a flexible grid system
      const cols = count === 2 ? 2 : Math.ceil(Math.sqrt(count));
      const rows = Math.ceil(count / cols);
      
      return {
        container: { 
          display: 'grid', 
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          width: '100%', 
          height: '100vh', // Use viewport height as fallback
          minHeight: '400px', // Ensure minimum container height
          gap: '2px'
        },
        item: { 
          width: '100%', 
          height: '100%',
          minHeight: '120px' // Ensure minimum height for readability
        }
      };
    }
  };
  
  const layoutStyles = getLayoutStyles(zoneCount);
  
  return (
    <div style={layoutStyles.container}>
      {zoneEntries.map(([zoneName, zoneMedia]) => (
        <div 
          key={zoneName} 
          style={{
            ...layoutStyles.item,
            position: 'relative',
            overflow: 'hidden' // Prevent content from spilling out
          }}
        >
          <ZoneRenderer zoneMedia={zoneMedia} />
        </div>
      ))}
    </div>
  );
};

export default MultiZone;