import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Image } from '@enact/sandstone/Image';
import { Marquee } from '@enact/sandstone/Marquee';
import { VideoPlayer } from '@enact/sandstone/VideoPlayer';

// A base URL for media assets like images and videos. This might need to be configured.
const MEDIA_BASE_URL = 'https://demo.cleartouchmedia.com/images/';

const ZoneRenderer = ({ zoneMedia, style, ...rest }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // This effect hook manages the timer to cycle through media items.
  useEffect(() => {
    // If there's no media or only one item, don't set a timer.
    if (!zoneMedia || zoneMedia.length <= 1) {
      return;
    }

    const currentItem = zoneMedia[currentIndex];
    // Duration is in seconds, convert to milliseconds for setTimeout. Default to 5 seconds.
    const duration = (parseInt(currentItem.duration, 10) || 5) * 1000;

    const timer = setTimeout(() => {
      // Advance to the next item, looping back to the start if at the end.
      setCurrentIndex((prevIndex) => (prevIndex + 1) % zoneMedia.length);
    }, duration);

    // Cleanup function: clear the timer if the component unmounts or dependencies change.
    return () => clearTimeout(timer);
  }, [currentIndex, zoneMedia]);


  // Render a placeholder if the zone has no media assigned.
  if (!zoneMedia || zoneMedia.length === 0) {
    return (
      <div style={{ ...style, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        No media assigned to this zone.
      </div>
    );
  }

  const currentMediaItem = zoneMedia[currentIndex];

  let content;
  const zoneStyle = {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    ...style
  };

  // The switch now uses `app_type` from the media item itself.
  switch (currentMediaItem.app_type) {
    case 'image':
      content = (
        <Image
          src={`${MEDIA_BASE_URL}${currentMediaItem.url}`}
          sizing="contain"
          style={{ width: '100%', height: '100%' }}
        />
      );
      break;

    case 'video':
      content = (
        <VideoPlayer
          autoPlay
          muted
          // We don't loop the video; the timer handles advancing to the next media item.
          style={{ width: '100%', height: '100%' }}
        >
          <source src={`${MEDIA_BASE_URL}${currentMediaItem.url}`} type="video/mp4" />
        </VideoPlayer>
      );
      break;

    case 'text_app':
      // Apply background color from the media item to the zone container.
      if (currentMediaItem.background_color) {
        zoneStyle.backgroundColor = currentMediaItem.background_color;
      }
      content = (
        <Marquee
          alignment="center"
          marqueeOn="render"
          style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div style={{
            fontSize: `${currentMediaItem.scroll_font_size || 50}px`,
            color: currentMediaItem.text_color || '#FFFFFF',
            fontFamily: currentMediaItem.scroll_font_family || 'Arial'
          }}>
            {currentMediaItem.text}
          </div>
        </Marquee>
      );
      break;

    // Cases for other app types can be added here.
    case 'url':
      // Use an iframe to embed the URL
      content = (
        <iframe
          src={currentMediaItem.app_url}
          width="100%"
          height="100%"
          frameBorder="0"
          allowFullScreen
          title="URL Content"
        />
      );
      break;

    case 'youtube': {
      // Construct the YouTube embed URL and use an iframe
      const videoId = currentMediaItem.youtube_video_ids;
      const youtubeEmbedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`; // autoplay and mute are often needed
      content = (
        <iframe
          src={youtubeEmbedUrl}
          width="100%"
          height="100%"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube Video"
        />
      );
      break;
    }
    case 'weather': {
      content = <div>Weather for {currentMediaItem.weather_location}</div>;
      break;
    }
    case 'digital_clock': {
      content = <div>Digital Clock ({currentMediaItem.timezone})</div>;
      break;
    }
    default: {
      content = <div>Unsupported app type: {currentMediaItem.app_type}</div>;
      break;
    }
  }

  return (
    <div {...rest} style={zoneStyle} className={`zone-${currentMediaItem.app_type}`}>
      {content}
    </div>
  );
};

ZoneRenderer.propTypes = {
  /**
   * An array of media items to be displayed in sequence in the zone.
   */
  zoneMedia: PropTypes.arrayOf(PropTypes.object).isRequired,
  /**
   * Custom styles for the zone container.
   */
  style: PropTypes.object
};

export default ZoneRenderer;