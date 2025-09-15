import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Image } from '@enact/sandstone/Image';
import { Marquee } from '@enact/sandstone/Marquee';
import { VideoPlayer } from '@enact/sandstone/VideoPlayer';

// A base URL for media assets like images and videos. This might need to be configured.
const MEDIA_BASE_URL = 'https://demo.cleartouchmedia.com/images/';

// Simple Weather Component
const WeatherDisplay = ({ weatherData, location }) => {
  if (!weatherData) {
    return <div>Loading weather for {location}...</div>;
  }

  try {
    const weather = JSON.parse(weatherData);
    const current = weather.list?.[0];
    if (!current) {
      return <div>No weather data available</div>;
    }

    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>{weather.city?.name || location}</h2>
        <div style={{ fontSize: '48px', margin: '20px 0' }}>
          {Math.round(current.main.temp)}°C
        </div>
        <div style={{ fontSize: '24px', textTransform: 'capitalize' }}>
          {current.weather?.[0]?.description || 'No description'}
        </div>
        <div style={{ fontSize: '18px', marginTop: '10px' }}>
          Feels like {Math.round(current.main.feels_like)}°C
        </div>
      </div>
    );
  } catch (error) {
    return <div>Error parsing weather data</div>;
  }
};

// Simple Digital Clock Component
const DigitalClock = ({ timezone = 'UTC' }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date, tz) => {
    try {
      return date.toLocaleString('en-US', {
        timeZone: tz,
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return date.toLocaleString();
    }
  };

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '10px' }}>
        {formatTime(time, timezone).split(', ')[1]?.split(' ').slice(0, 2).join(' ')}
      </div>
      <div style={{ fontSize: '24px' }}>
        {formatTime(time, timezone).split(', ')[0]}
      </div>
      <div style={{ fontSize: '18px', marginTop: '10px' }}>
        {formatTime(time, timezone).split(', ')[1]?.split(' ').slice(2).join(' ')}
      </div>
    </div>
  );
};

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

  // Reset index when zoneMedia changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [zoneMedia]);

  // Render a placeholder if the zone has no media assigned.
  if (!zoneMedia || zoneMedia.length === 0) {
    return (
      <div style={{ 
        ...style, 
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#2a2a2a',
        color: '#fff'
      }}>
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
    position: 'relative',
    ...style
  };

  // The switch now uses `app_type` from the media item itself.
  switch (currentMediaItem.app_type) {
    case 'image':
     { content = (
        <Image
          src={`${MEDIA_BASE_URL}${currentMediaItem.url}`}
          sizing="contain"
          style={{ 
            width: '100%', 
            height: '100%',
            objectFit: 'cover'
          }}
          onError={(e) => {
            console.error('Image failed to load:', currentMediaItem.url);
            e.target.style.display = 'none';
          }}
        />
      );
      break;}

    case 'video':
      {content = (
        <VideoPlayer
          key={currentMediaItem.id} // Force re-render when video changes
          autoPlay
          muted
          // We don't loop the video; the timer handles advancing to the next media item.
          style={{ width: '100%', height: '100%' }}
          onError={() => console.error('Video failed to load:', currentMediaItem.url)}
        >
          <source src={`${MEDIA_BASE_URL}${currentMediaItem.url}`} type="video/mp4" />
        </VideoPlayer>
      );
      break;}

    case 'text_app':
     { // Apply background color from the media item to the zone container.
      if (currentMediaItem.background_color) {
        zoneStyle.backgroundColor = currentMediaItem.background_color;
      }
      content = (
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
          <div style={{
            fontSize: `${currentMediaItem.scroll_font_size || 50}px`,
            color: currentMediaItem.text_color || '#FFFFFF',
            fontFamily: currentMediaItem.scroll_font_family || 'Arial',
            padding: '20px',
            textAlign: 'center'
          }}>
            {currentMediaItem.text}
          </div>
        </Marquee>
      );
      break;}

    case 'url':
      content = (
        <iframe
          src={currentMediaItem.app_url}
          style={{ 
            width: '100%', 
            height: '100%', 
            border: 'none' 
          }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={currentMediaItem.app_name || 'External Content'}
        />
      );
      break;

    case 'youtube': {
      const videoId = currentMediaItem.youtube_video_ids;
      const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1` : null;
      
      content = embedUrl ? (
        <iframe
          src={embedUrl}
          style={{ 
            width: '100%', 
            height: '100%', 
            border: 'none' 
          }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={`YouTube Video: ${currentMediaItem.app_name || 'Video'}`}
        />
      ) : (
        <div>No YouTube video ID provided</div>
      );
      break;
    }

    case 'weather':
      content = (
        <WeatherDisplay 
          weatherData={currentMediaItem.weather_data}
          location={currentMediaItem.weather_location}
        />
      );
      break;

    case 'digital_clock':
      content = (
        <DigitalClock 
          timezone={currentMediaItem.timezone || 'UTC'}
        />
      );
      break;

    default:
      content = (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <div>Unsupported app type: {currentMediaItem.app_type}</div>
          <div style={{ fontSize: '14px', marginTop: '10px', opacity: 0.7 }}>
            Media ID: {currentMediaItem.id}
          </div>
        </div>
      );
      break;
  }

  return (
    <div 
      {...rest} 
      style={zoneStyle} 
      className={`zone-${currentMediaItem.app_type}`}
    >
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