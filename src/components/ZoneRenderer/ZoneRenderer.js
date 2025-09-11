import kind from '@enact/core/kind';
import PropTypes from 'prop-types';
import {Image} from '@enact/sandstone/Image';
import {Marquee} from '@enact/sandstone/Marquee';
import {VideoPlayer} from '@enact/sandstone/VideoPlayer';

// Render a media zone (image)
const renderMediaZone = (zone, mediaData) => {
  const media = mediaData?.[zone.mediaId];

  if (!media) {
    return <div>No media selected</div>;
  }

  return (
    <Image
      src={media.url}
      sizing="contain"
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain'
      }}
    />
  );
};

// Render a video zone
const renderVideoZone = (zone, mediaData) => {
  const media = mediaData?.[zone.mediaId];

  if (!media) {
    return <div>No video selected</div>;
  }

  return (
    <VideoPlayer
      autoPlay
      loop
      muted
      style={{
        width: '100%',
        height: '100%'
      }}
    >
      <source src={media.url} type={`video/${media.format || 'mp4'}`} />
    </VideoPlayer>
  );
};

// Render a text zone
const renderTextZone = (zone) => {
  const { content = 'Text Zone', style = {} } = zone;
  const textStyle = {
    fontSize: style.fontSize || '24px',
    color: style.color || '#fff',
    textAlign: style.textAlign || 'center',
    padding: '10px',
    width: '100%',
    ...style
  };

  return (
    <Marquee
      alignment="center"
      marqueeOn="render"
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div style={textStyle}>
        {content}
      </div>
    </Marquee>
  );
};

// Render a Twitter zone
const renderTwitterZone = (zone, twitterData) => {
  const { tweetId } = zone;
  const tweet = twitterData?.[tweetId];

  if (!tweet) {
    return <div>No Twitter data available</div>;
  }

  return (
    <div style={{
      padding: '10px',
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '10px'
      }}>
        <Image
          src={tweet.user.profileImageUrl}
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            marginRight: '10px'
          }}
        />
        <div>
          <div style={{ fontWeight: 'bold' }}>{tweet.user.name}</div>
          <div style={{ opacity: 0.7 }}>@{tweet.user.screenName}</div>
        </div>
      </div>
      <div style={{
        fontSize: '18px',
        marginBottom: '10px',
        lineHeight: '1.4'
      }}>
        {tweet.text}
      </div>
      {tweet.mediaUrl && (
        <div style={{
          marginTop: '10px',
          maxHeight: '60%',
          display: 'flex',
          justifyContent: 'center'
        }}>
          <Image
            src={tweet.mediaUrl}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain'
            }}
          />
        </div>
      )}
    </div>
  );
};

/**
 * ZoneRenderer component handles the rendering of different types of content
 * within a layout zone (e.g., images, videos, text, Twitter feeds, etc.)
 */
const ZoneRenderer = kind({
  name: 'ZoneRenderer',

  propTypes: {
    /**
     * Zone configuration object
     */
    zone: PropTypes.shape({
      id: PropTypes.string.isRequired,
      type: PropTypes.oneOf(['media', 'text', 'twitter', 'video']).isRequired,
      content: PropTypes.string,
      mediaId: PropTypes.string,
      style: PropTypes.object,
      autoRefresh: PropTypes.bool,
      refreshInterval: PropTypes.number
    }).isRequired,

    /**
     * Media data for media zones
     */
    mediaData: PropTypes.object,

    /**
     * Twitter data for social media zones
     */
    twitterData: PropTypes.object,

    /**
     * Callback when the zone is clicked
     */
    onClick: PropTypes.func,

    /**
     * Custom styles for the zone container
     */
    style: PropTypes.object
  },

  defaultProps: {
    onClick: () => {},
    style: {}
  },

  styles: {
    css: {
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      position: 'relative'
    },
    className: 'zone-renderer'
  },

  render: ({zone, mediaData, twitterData, onClick, style, ...rest}) => {
    const zoneStyle = {
      width: '100%',
      height: '100%',
      backgroundColor: '#1a1a1a',
      color: '#fff',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      ...style,
      ...zone.style
    };

    let content;

    switch (zone.type) {
      case 'media':
        content = renderMediaZone(zone, mediaData);
        break;
      case 'video':
        content = renderVideoZone(zone, mediaData);
        break;
      case 'text':
        content = renderTextZone(zone);
        break;
      case 'twitter':
        content = renderTwitterZone(zone, twitterData);
        break;
      default:
        content = <div>Unsupported zone type: {zone.type}</div>;
    }

    return (
      <div
        {...rest}
        style={zoneStyle}
        onClick={onClick}
        className={`zone-${zone.type}`}
      >
        {content}
      </div>
    );
  }
});

export default ZoneRenderer;