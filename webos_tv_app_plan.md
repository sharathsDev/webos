## 4. Implementation Roadmap (Updated for Enact)

### Phase 1: Foundation Setup (Week 1-2)

#### Enhanced Enact Project Setup
Since you already have the basic Enact setup, we'll enhance it:

1. **Install Additional Dependencies**
   ```bash
   npm install @enact/fetch
   npm install @enact/webos # For WebOS specific services
   ```

2. **Update Project Structure**
   ```bash
   mkdir -p src/components/{HomeScreen,ScreenDetails,LayoutManager,ZoneRenderer}
   mkdir -p src/services
   mkdir -p src/views
   mkdir -p src/layouts
   mkdir -p src/utils
   ```

3. **Enhanced App Configuration (webos-meta/appinfo.json)**
   ```json
   {
     "id": "com.cleartouch.signage",
     "version": "1.0.0",
     "vendor": "Cleartouch Media",
     "type": "web",
     "main": "index.html",
     "title": "Cleartouch Digital Signage",
     "icon": "icon.png",
     "largeIcon": "largeIcon.png",
     "requiredPermissions": [
       "internet",
       "storage"
     ],
     "uiRevision": "2"
   }
   ```

#### Key Deliverables
- Enhanced Enact project structure
- Cleartouch API service integration
- Basic Sandstone UI components
- Spotlight navigation setup

### Phase 2: Device Registration & API Integration (Week 3-4)

#### Registration Panel Component
```javascript
// src/views/RegistrationPanel.js
import {Panel, Header, Input, Button} from '@enact/sandstone/Panels';
import {useState} from 'react';
import Spotlight from '@enact/spotlight';
import CleartouchApiService from '../services/CleartouchApiService';

const RegistrationPanel = ({onRegistrationSuccess}) => {
  const [deviceId, setDeviceId] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState('');

  const handleRegistration = async () => {
    if (!deviceId.trim()) {
      setRegistrationStatus('Please enter a valid device ID');
      return;
    }

    setIsRegistering(true);
    setRegistrationStatus('Registering device...');

    try {
      const result = await CleartouchApiService.registerDevice(deviceId);
      
      if (result.success) {
        // Update with device info
        const deviceInfo = await getWebOSDeviceInfo();
        await CleartouchApiService.updateScreenRegistration(deviceInfo);
        
        setRegistrationStatus('Registration successful!');
        setTimeout(() => {
          onRegistrationSuccess(result.data);
        }, 1000);
      } else {
        setRegistrationStatus(`Registration failed: ${result.error}`);
      }
    } catch (error) {
      setRegistrationStatus(`Error: ${error.message}`);
    } finally {
      setIsRegistering(false);
    }
  };

  const getWebOSDeviceInfo = async () => {
    // Use WebOS services to get device information
    return {
      deviceModel: 'WebOS TV', // Get from WebOS API
      deviceOS: 'WebOS',
      manufacturer: 'LG',
      appVersion: '1.0.0',
      // Add more device-specific info
    };
  };

  return (
    <div className="registration-panel">
      <h2>Device Registration</h2>
      <Input
        placeholder="Enter Device ID"
        value={deviceId}
        onChange={({value}) => setDeviceId(value)}
        data-spotlight-default
      />
      <Button
        onClick={handleRegistration}
        disabled={isRegistering}
      >
        {isRegistering ? 'Registering...' : 'Register Device'}
      </Button>
      {registrationStatus && (
        <div className="status-message">{registrationStatus}</div>
      )}
    </div>
  );
};

export default RegistrationPanel;
```

#### Device Information Service
```javascript
// src/services/DeviceInfoService.js
import {ServiceRequest} from '@enact/webos/service';

class DeviceInfoService {
  async getDeviceInfo() {
    return new Promise((resolve) => {
      const request = new ServiceRequest({
        service: 'luna://com.webos.service.tv.systemproperty',
        method: 'getSystemInfo'
      }, {
        onSuccess: (result) => {
          resolve({
            modelName: result.modelName,
            firmwareVersion: result.firmwareVersion,
            serialNumber: result.serialNumber,
            deviceId: result.deviceId
          });
        },
        onFailure: () => {
          // Fallback device info
          resolve({
            modelName: 'WebOS TV',
            firmwareVersion: 'Unknown',
            serialNumber: 'Unknown',
            deviceId: 'webos-' + Date.now()
          });
        }
      });
    });
  }

  async getNetworkInfo() {
    return new Promise((resolve) => {
      const request = new ServiceRequest({
        service: 'luna://com.webos.service.connectionmanager',
        method: 'getstatus'
      }, {
        onSuccess: (result) => {
          resolve({
            isConnected: result.isConnected,
            ipAddress: result.ipAddress,
            macAddress: result.wired?.macAddress || result.wifi?.macAddress
          });
        },
        onFailure: () => {
          resolve({
            isConnected: true,
            ipAddress: 'Unknown',
            macAddress: 'Unknown'
          });
        }
      });
    });
  }
}

export default new DeviceInfoService();
```

#### Key Deliverables
- Complete device registration flow
- WebOS device information integration
- API service with all endpoints implemented
- Registration status management

### Phase 3: Composition Management (Week 5-6)

#### Main Panel Component
```javascript
// src/views/MainPanel.js
import {Panel, Item, Button} from '@enact/sandstone/Panels';
import {useEffect, useState} from 'react';
import CleartouchApiService from '../services/CleartouchApiService';

const MainPanel = ({deviceInfo, onNavigateToComposition}) => {
  const [compositionStatus, setCompositionStatus] = useState(null);
  const [screenDetails, setScreenDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadScreenData();
    // Set up periodic status checks
    const interval = setInterval(loadScreenData, 60000); // Every minute
    return () => clearInterval(interval);
  }, []);

  const loadScreenData = async () => {
    setIsLoading(true);
    try {
      const [statusResult, detailsResult] = await Promise.all([
        CleartouchApiService.checkCompositionStatus(),
        CleartouchApiService.getScreenDetails()
      ]);

      if (statusResult.success) {
        setCompositionStatus(statusResult.data);
      }

      if (detailsResult.success) {
        setScreenDetails(detailsResult.data);
      }
    } catch (error) {
      console.error('Error loading screen data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartComposition = () => {
    if (compositionStatus?.composition_id) {
      onNavigateToComposition();
    }
  };

  return (
    <div className="main-panel">
      <div className="device-info-section">
        <h3>Device Information</h3>
        <Item>Device ID: {CleartouchApiService.deviceId}</Item>
        <Item>Screen ID: {CleartouchApiService.randomNumber}</Item>
        <Item>Status: {screenDetails?.status || 'Unknown'}</Item>
      </div>

      <div className="composition-section">
        <h3>Composition Status</h3>
        {compositionStatus ? (
          <>
            <Item>Composition ID: {compositionStatus.composition_id}</Item>
            <Item>Status: {compositionStatus.status}</Item>
            <Button 
              onClick={handleStartComposition}
              data-spotlight-default
            >
              Start Composition Display
            </Button>
          </>
        ) : (
          <Item>No composition assigned</Item>
        )}
      </div>

      <div className="actions-section">
        <Button onClick={loadScreenData} disabled={isLoading}>
          {isLoading ? 'Refreshing...' : 'Refresh Status'}
        </Button>
      </div>
    </div>
  );
};

export default MainPanel;
```

#### Key Deliverables
- Main dashboard with device status
- Composition status monitoring
- Screen details display
- Navigation to composition view

### Phase 4: Layout System & Content Rendering (Week 7-9)

#### Composition Panel with Layout Rendering
```javascript
// src/views/CompositionPanel.js
import {Panel} from '@enact/sandstone/Panels';
import {useEffect, useState} from 'react';
import CleartouchApiService from '../services/CleartouchApiService';
import LayoutManager from '../components/LayoutManager/LayoutManager';

const CompositionPanel = ({deviceInfo, onNavigateBack}) => {
  const [composition, setComposition] = useState(null);
  const [mediaData, setMediaData] = useState({});
  const [twitterData, setTwitterData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCompositionData();
    
    // Set up real-time updates
    const interval = setInterval(loadCompositionData, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadCompositionData = async () => {
    try {
      const statusResult = await CleartouchApiService.checkCompositionStatus();
      
      if (statusResult.success && statusResult.data.composition_id) {
        const compositionResult = await CleartouchApiService.getCompositionDetailsById(
          statusResult.data.composition_id
        );

        if (compositionResult.success) {
          setComposition(compositionResult.data);
          await loadMediaData(compositionResult.data);
        }
      }
    } catch (error) {
      console.error('Error loading composition data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMediaData = async (compositionData) => {
    const mediaPromises = [];
    const mediaIds = extractMediaIds(compositionData);

    // Load media details
    mediaIds.forEach(mediaId => {
      mediaPromises.push(
        CleartouchApiService.getMediaDetails(mediaId)
      );
    });

    // Load Twitter data if needed
    const twitterMediaIds = extractTwitterMediaIds(compositionData);
    if (twitterMediaIds.length > 0) {
      mediaPromises.push(
        CleartouchApiService.getTwitterData(twitterMediaIds[0])
      );
    }

    const results = await Promise.all(mediaPromises);
    
    // Process media results
    const mediaMap = {};
    results.forEach((result, index) => {
      if (result.success) {
        if (index < mediaIds.length) {
          mediaMap[mediaIds[index]] = result.data;
        } else {
          setTwitterData(result.data);
        }
      }
    });

    setMediaData(mediaMap);
  };

  const extractMediaIds = (compositionData) => {
    // Extract media IDs from composition data
    const mediaIds = [];
    if (compositionData.zones) {
      compositionData.zones.forEach(zone => {
        if (zone.media_id) {
          mediaIds.push(zone.media_id);
        }
      });
    }
    return mediaIds;
  };

  const extractTwitterMediaIds = (compositionData) => {
    // Extract Twitter media IDs from composition data
    const twitterIds = [];
    if (compositionData.zones) {
      compositionData.zones.forEach(zone => {
        if (zone.type === 'twitter' && zone.media_id) {
          twitterIds.push(zone.media_id);
        }
      });
    }
    return twitterIds;
  };

  if (isLoading) {
    return <div className="loading">Loading composition...</div>;
  }

  if (!composition) {
    return (
      <div className="no-composition">
        <h3>No composition available</h3>
        <Button onClick={onNavigateBack}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="composition-panel">
      <LayoutManager
        composition={composition}
        mediaData={mediaData}
        twitterData={twitterData}
        onNavigateBack={onNavigateBack}
      />
    </div>
  );
};

export default CompositionPanel;
```

#### Layout Manager Component
```javascript
// src/components/LayoutManager/LayoutManager.js
import {useState, useEffect} from 'react';
import SingleZone from '../../layouts/SingleZone';
import MultiZone from '../../layouts/MultiZone';
import GridLayout from '../../layouts/GridLayout';
import TwitterLayout from '../../layouts/TwitterLayout';

const LayoutManager = ({composition, mediaData, twitterData, onNavigateBack}) => {
  const [currentLayout, setCurrentLayout] = useState(null);

  useEffect(() => {
    if (composition) {
      renderLayout();
    }
  }, [composition, mediaData, twitterData]);

  const renderLayout = () => {
    const layoutType = determineLayoutType(composition);
    
    switch(layoutType) {
      case 'single':
        setCurrentLayout(
          <SingleZone 
            composition={composition}
            mediaData={mediaData}
          />
        );
        break;
      case 'multi':
        setCurrentLayout(
          <MultiZone 
            composition={composition}
            mediaData={mediaData}
          />
        );
        break;
      case 'grid':
        setCurrentLayout(
          <GridLayout 
            composition={composition}
            mediaData={mediaData}
          />
        );
        break;
      case 'twitter':
        setCurrentLayout(
          <TwitterLayout 
            composition={composition}
            twitterData={twitterData}
            mediaData={mediaData}
          />
        );
        break;
      default:
        setCurrentLayout(
          <div className="unsupported-layout">
            <h3>Unsupported layout type</h3>
          </div>
        );
    }
  };

  const determineLayoutType = (compositionData) => {
    if (!compositionData.zones || compositionData.zones.length === 0) {
      return 'single';
    }

    const hasTwitter = compositionData.zones.some(zone => zone.type === 'twitter');
    if (hasTwitter) {
      return 'twitter';
    }

    if (compositionData.zones.length === 1) {
      return 'single';
    }

    if (compositionData.layout_type === 'grid') {
      return 'grid';
    }

    return 'multi';
  };

  return (
    <div className="layout-manager" data-spotlight-container>
      {currentLayout}
    </div>
  );
};

export default LayoutManager;
```

#### Zone Renderer Component
```javascript
// src/components/ZoneRenderer/ZoneRenderer.js
import {useEffect, useState} from 'react';

const ZoneRenderer = ({zone, mediaData, twitterData, style}) => {
  const [content, setContent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    renderZoneContent();
  }, [zone, mediaData, twitterData]);

  const renderZoneContent = async () => {
    try {
      switch(zone.type) {
        case 'image':
          setContent(renderImage());
          break;
        case 'video':
          setContent(renderVideo());
          break;
        case 'twitter':
          setContent(renderTwitter());
          break;
        case 'text':
          setContent(renderText());
          break;
        case 'web':
          setContent(renderWeb());
          break;
        default:
          setContent(renderDefault());
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const renderImage = () => {
    const media = mediaData[zone.media_id];
    if (!media || !media.url) {
      return <div className="zone-error">Image not found</div>;
    }

    return (
      <img
        src={media.url}
        alt={media.title || 'Zone content'}
        className="zone-image"
        style={{
          width: '100%',
          height: '100%',
          objectFit: zone.fit_mode || 'cover'
        }}
      />
    );
  };

  const renderVideo = () => {
    const media = mediaData[zone.media_id];
    if (!media || !media.url) {
      return <div className="zone-error">Video not found</div>;
    }

    return (
      <video
        src={media.url}
        className="zone-video"
        autoPlay
        loop
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: zone.fit_mode || 'cover'
        }}
      />
    );
  };

  const renderTwitter = () => {
    if (!twitterData || !twitterData.tweets) {
      return <div className="zone-loading">Loading Twitter content...</div>;
    }

    return (
      <div className="twitter-zone">
        {twitterData.tweets.map((tweet, index) => (
          <div key={index} className="tweet-item">
            <div className="tweet-author">@{tweet.author}</div>
            <div className="tweet-content">{tweet.content}</div>
            <div className="tweet-time">{tweet.created_at}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderText = () => {
    const media = mediaData[zone.media_id];
    if (!media || !media.content) {
      return <div className="zone-error">Text content not found</div>;
    }

    return (
      <div 
        className="zone-text"
        style={{
          fontSize: zone.font_size || '24px',
          color: zone.text_color || '#ffffff',
          textAlign: zone.text_align || 'left',
          padding: '20px'
        }}
        dangerouslySetInnerHTML={{__html: media.content}}
      />
    );
  };

  const renderWeb = () => {
    const media = mediaData[zone.media_id];
    if (!media || !media.url) {
      return <div className="zone-error">Web content not found</div>;
    }

    return (
      <iframe
        src={media.url}
        className="zone-web"
        style={{
          width: '100%',
          height: '100%',
          border: 'none'
        }}
        title={`Web content ${zone.id}`}
      />
    );
  };

  const renderDefault = () => {
    return (
      <div className="zone-default">
        <h4>Zone {zone.id}</h4>
        <p>Type: {zone.type}</p>
        <p>Media ID: {zone.media_id}</p>
      </div>
    );
  };

  if (error) {
    return (
      <div className="zone-error" style={style}>
        Error: {error}
      </div>
    );
  }

  return (
    <div className="zone-container" style={style}>
      {content}
    </div>
  );
};

export default ZoneRenderer;
```

#### Key Deliverables
- Complete composition rendering system
- Multiple layout templates
- Zone-based content rendering
- Media type support (image, video, text, web, twitter)
- Real-time content updates

### Phase 5: TV Optimization & Performance (Week 10-11)

#### TV-Specific Optimizations
```javascript
// src/utils/TVOptimizations.js
class TVOptimizations {
  constructor() {
    this.performanceMetrics = {
      memoryUsage: 0,
      cpuUsage: 0,
      frameRate: 0
    };
  }

  // Safe area calculations for different TV models
  calculateSafeArea() {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    return {
      left: screenWidth * 0.05,
      right: screenWidth * 0.95,
      top: screenHeight * 0.05,
      bottom: screenHeight * 0.95,
      width: screenWidth * 0.9,
      height: screenHeight * 0.9
    };
  }

  // Text sizing for TV viewing distances
  calculateOptimalFontSize(distance = '3m', textType = 'body') {
    const baseSizes = {
      '2m': { 
        title: 48, 
        subtitle: 32, 
        body: 24, 
        caption: 18 
      },
      '3m': { 
        title: 60, 
        subtitle: 42, 
        body: 32, 
        caption: 24 
      },
      '4m': { 
        title: 72, 
        subtitle: 52, 
        body: 40, 
        caption: 30 
      }
    };
    return baseSizes[distance]?.[textType] || baseSizes['3m'][textType];
  }

  // Memory management for continuous operation
  optimizeMemoryUsage() {
    // Force garbage collection if available
    if (window.gc) {
      window.gc();
    }

    // Clean up unused media elements
    this.cleanupMediaElements();
    
    // Monitor memory usage
    this.monitorPerformance();
  }

  cleanupMediaElements() {
    const mediaElements = document.querySelectorAll('video, audio, img');
    mediaElements.forEach(element => {
      if (!element.closest('.zone-container')) {
        // Remove elements not in active zones
        if (element.tagName === 'VIDEO' || element.tagName === 'AUDIO') {
          element.pause();
          element.removeAttribute('src');
          element.load();
        }
      }
    });
  }

  monitorPerformance() {
    if (performance.memory) {
      this.performanceMetrics.memoryUsage = performance.memory.usedJSHeapSize / 1048576; // MB
    }

    // Monitor frame rate
    let lastTime = performance.now();
    let frameCount = 0;

    const measureFrameRate = (currentTime) => {
      frameCount++;
      if (currentTime - lastTime >= 1000) {
        this.performanceMetrics.frameRate = Math.round((frameCount * 1000) / (currentTime - lastTime));
        frameCount = 0;
        lastTime = currentTime;
      }
      requestAnimationFrame(measureFrameRate);
    };

    requestAnimationFrame(measureFrameRate);
  }

  // Content preloading for smooth transitions
  preloadContent(mediaUrls) {
    mediaUrls.forEach(url => {
      if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
        const img = new Image();
        img.src = url;
      } else if (url.match(/\.(mp4|webm|ogg)$/i)) {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.src = url;
      }
    });
  }

  // Performance alerts for continuous monitoring
  setupPerformanceAlerts() {
    setInterval(() => {
      const metrics = this.performanceMetrics;
      
      if (metrics.memoryUsage > 500) { // 500MB threshold
        console.warn('High memory usage detected:', metrics.memoryUsage, 'MB');
        this.optimizeMemoryUsage();
      }

      if (metrics.frameRate < 30) {
        console.warn('Low frame rate detected:', metrics.frameRate, 'FPS');
      }
    }, 10000); // Check every 10 seconds
  }
}

export default new TVOptimizations();
```

#### Sandstone Theme Customization
```less
// src/components/App/App.module.less
.app {
  // TV-safe colors
  --primary-color: #0078d4;
  --secondary-color: #ffffff;
  --background-color: #000000;
  --text-color: #ffffff;
  --error-color: #ff4444;
  --success-color: #00aa00;

  // TV-optimized spacing
  --safe-margin: 5vh 5vw;
  --focus-border: 3px solid #0078d4;
  --focus-shadow: 0 0 10px rgba(0, 120, 212, 0.8);

  background-color: var(--background-color);
  color: var(--text-color);
  font-size: 32px; // Base font size for TV
  line-height: 1.4;
  padding: var(--safe-margin);
}

.registration-panel,
.main-panel,
.composition-panel {
  display: flex;
  flex-direction: column;
  gap: 30px;
  max-width: 90vw;
  margin: 0 auto;
}

// Focus indicators for TV navigation
.sandstone-button:focus,
.sandstone-input:focus {
  border: var(--focus-border);
  box-shadow: var(--focus-shadow);
  outline: none;
}

// Zone-specific styles
.zone-container {
  position: absolute;
  overflow: hidden;
  border-radius: 8px;
  
  &.zone-image img {
    transition: transform 0.3s ease;
  }
  
  &.zone-video video {
    transition: opacity 0.3s ease;
  }
}

.twitter-zone {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  background: rgba(29, 161, 242, 0.1);
  
  .tweet-item {
    background: rgba(255, 255, 255, 0.1);
    padding: 15px;
    border-radius: 8px;
    
    .tweet-author {
      font-weight: bold;
      color: #1da1f2;
      margin-bottom: 10px;
    }
    
    .tweet-content {
      font-size: 28px;
      line-height: 1.3;
      margin-bottom: 10px;
    }
    
    .tweet-time {
      font-size: 20px;
      opacity: 0.7;
    }
  }
}

// Loading states
.loading,
.zone-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  color: var(--secondary-color);
  
  &::after {
    content: '';
    width: 40px;
    height: 40px;
    border: 4px solid transparent;
    border-top: 4px solid var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-left: 20px;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

// Error states
.zone-error,
.no-composition {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  font-size: 32px;
  color: var(--error-color);
  text-align: center;
}

// Status indicators
.status-message {
  padding: 20px;
  border-radius: 8px;
  font-size: 28px;
  text-align: center;
  
  &.success {
    background-color: rgba(0, 170, 0, 0.2);
    color: var(--success-color);
  }
  
  &.error {
    background-color: rgba(255, 68, 68, 0.2);
    color: var(--error-color);
  }
  
  &.info {
    background-color: rgba(0, 120, 212, 0.2);
    color: var(--primary-color);
  }
}
```

#### Key Deliverables
- TV-optimized performance monitoring
- Memory management for 24/7 operation
- Safe area implementation
- Custom Sandstone theme for TV
- Content preloading system

### Phase 6: Testing & Deployment (Week 12)

#### Testing Strategy
1. **WebOS TV Emulator Testing**
   ```bash
   # Build the app
   npm run pack-p
   
   # Install on emulator
   ares-install --device emulator ./dist/com.cleartouch.signage_1.0.0_all.ipk
   
   # Launch and test
   ares-launch --device emulator com.cleartouch.signage
   ```

2. **Device Testing Checklist**
   - [ ] Device registration flow
   - [ ] API communication with all endpoints
   - [ ] Composition loading and display
   - [ ] Layout switching and rendering
   - [ ] Media content playback (images, videos)
   - [ ] Twitter content integration
   - [ ] Remote control navigation
   - [ ] 24/7 operation stability
   - [ ] Memory usage monitoring
   - [ ] Error handling and recovery

3. **Performance Testing Script**
   ```javascript
   // src/utils/TestingUtils.js
   class TestingUtils {
     async runPerformanceTests() {
       console.log('Starting performance tests...');
       
       // Test API response times
       const apiTests = await this.testApiPerformance();
       
       // Test memory usage
       const memoryTests = await this.testMemoryUsage();
       
       // Test rendering performance
       const renderingTests = await this.testRenderingPerformance();
       
       return {
         api: apiTests,
         memory: memoryTests,
         rendering: renderingTests
       };
     }
     
     async testApiPerformance() {
       const startTime = performance.now();
       await CleartouchApiService.checkCompositionStatus();
       const endTime = performance.now();
       
       return {
         responseTime: endTime - startTime,
         threshold: 5000, // 5 second threshold
         passed: (endTime - startTime) < 5000
       };
     }
   }
   ```

4. **Deployment Process**
   ```bash
   # Final build
   npm run pack-p
   
   # Create deployment package
   ares-package ./dist
   
   # Deploy to multiple TVs (example script)
   ./deploy-to-tvs.sh com.cleartouch.signage_1.0.0_all.ipk
   ```

#### Key Deliverables
- Complete testing suite
- Performance benchmarks
- Deployment scripts
- User documentation
- Maintenance guidelines

## 6. API Integration Details

### 6.1 API Endpoint Usage Flow

1. **Initial Registration**: `POST /api/screenRegiToken`
   - Send device_id
   - Receive bearer_token and random_number
   - Store authentication data locally

2. **Device Information Update**: `POST /api/updateScreenRegiToken`
   - Send complete device information
   - Update screen registration with WebOS details

3. **Status Monitoring Loop**:
   - `POST /api/devicestatuschk` - Every 30 seconds
   - `POST /api/compositionStatusCheck` - Every 60 seconds
   - `POST /api/screenDetailsBydeviceId` - On demand

4. **Content Loading**:
   - `POST /api/compositionDetailsById` - When composition changes
   - `POST /api/mediaDetailsByMediaId` - For each media item
   - `POST /api/getTwitterApiData` - For Twitter content

### 6.2 Error Handling Strategy

```javascript
// Enhanced error handling for API calls
const handleApiError = (error, endpoint) => {
  console.error(`API Error [${endpoint}]:`, error);
  
  // Network errors
  if (!navigator.onLine) {
    return { error: 'network_offline', message: 'Device is offline' };
  }
  
  // Authentication errors
  if (error.status === 401) {
    // Clear auth data and prompt re-registration
    CleartouchApiService.clearAuthData();
    return { error: 'auth_expired', message: 'Authentication expired' };
  }
  
  // Server errors
  if (error.status >= 500) {
    return { error: 'server_error', message: 'Server temporarily unavailable' };
  }
  
  return { error: 'unknown', message: error.message || 'Unknown error occurred' };
};
```

This updated plan now fully integrates with your existing Cleartouch API and leverages the Enact Sandstone framework you've already set up. The implementation focuses on the specific API endpoints you have available and provides a complete TV-optimized digital signage solution.# WebOS LG TV App Development Plan

## 1. Project Overview

### App Purpose
Digital signage/content management application for LG WebOS TVs with dynamic layout system and real-time content updates.

### Target Platform
- WebOS 3.0+ (LG Smart TVs 2016+)
- Focus on WebOS 6.0+ for latest features
- Remote control navigation optimized

## 2. Core Architecture

### 2.1 Application Structure
```
/webos-tv-app
├── /src
│   ├── /components
│   │   ├── HomeScreen.js
│   │   ├── ScreenDetails.js
│   │   ├── LayoutManager.js
│   │   └── ZoneRenderer.js
│   ├── /layouts
│   │   ├── SingleZone.js
│   │   ├── TwoColumn.js
│   │   ├── Grid.js
│   │   └── Custom.js
│   ├── /services
│   │   ├── DeviceService.js
│   │   ├── ApiService.js
│   │   ├── StorageService.js
│   │   └── ContentService.js
│   ├── /utils
│   │   ├── Navigation.js
│   │   ├── FocusManager.js
│   │   └── SafeAreaHelper.js
│   └── /assets
├── /webos
│   ├── appinfo.json
│   ├── icon.png
│   └── largeIcon.png
├── package.json
├── webpack.config.js
└── README.md
```

### 2.2 Main Components Detail

#### Home Screen Component
- **Purpose**: Entry point, device registration, status dashboard
- **Features**:
  - Device UUID display
  - Registration status indicator
  - Connection health monitoring
  - Basic app settings access
  - Emergency offline mode toggle

#### Screen Details Component
- **Purpose**: Main content display area
- **Features**:
  - Layout selection and preview
  - Composition metadata display
  - Content zone mapping
  - Real-time layout switching

#### Composition Layouts System
- **Purpose**: Template-based layout management
- **Supported Layouts**:
  - **Single Zone**: Full-screen content
  - **Two Column**: 70/30 or 50/50 split
  - **Grid Layout**: 2x2, 3x3, custom grids
  - **Header/Footer**: Top banner with main content
  - **L-Shape**: Corner content with main area
  - **Custom**: Dynamic positioning

#### Zone Management
- **Purpose**: Content area handling within layouts
- **Features**:
  - Dynamic zone sizing
  - Content type detection
  - Aspect ratio preservation
  - Transition animations
  - Content scheduling

## 3. Technical Specifications

### 3.1 WebOS Integration

#### App Configuration (appinfo.json)
```json
{
  "id": "com.company.signage",
  "version": "1.0.0",
  "vendor": "Company Name",
  "type": "web",
  "main": "index.html",
  "title": "Digital Signage",
  "icon": "icon.png",
  "largeIcon": "largeIcon.png",
  "requiredPermissions": [
    "internet",
    "storage"
  ],
  "uiRevision": "2"
}
```

#### WebOS Services Integration
- **Device Info**: `luna://com.webos.service.tv.systemproperty`
- **Network Status**: `luna://com.webos.service.connectionmanager`
- **Storage**: `luna://com.webos.service.db`

### 3.2 Navigation System

#### Remote Control Mapping
```javascript
const KeyCodes = {
  UP: 38,
  DOWN: 40,
  LEFT: 37,
  RIGHT: 39,
  ENTER: 13,
  BACK: 461,
  HOME: 412,
  RED: 415,
  GREEN: 417,
  YELLOW: 419,
  BLUE: 421
};
```

#### Focus Management
- Spatial navigation implementation
- Focus indicators with TV-safe colors
- Circular navigation in grids
- Focus memory for returning to previous states

### 3.3 Data Management

#### Local Storage Strategy
```javascript
// Device registration data
localStorage.setItem('deviceId', uuid);
localStorage.setItem('registrationStatus', status);

// Offline content cache
localStorage.setItem('lastComposition', compositionData);
localStorage.setItem('contentCache', JSON.stringify(cachedContent));

// App preferences
localStorage.setItem('settings', JSON.stringify(appSettings));
```

#### API Communication
- RESTful API integration
- WebSocket for real-time updates
- Retry mechanism for failed requests
- Offline queue for pending operations

## 4. Implementation Roadmap

### Phase 1: Foundation Setup (Week 1-2)

#### Development Environment
1. **WebOS CLI Setup**
   ```bash
   npm install -g @webosose/ares-cli
   ares-setup-device --search
   ares-setup-device --add tv
   ```

2. **Project Initialization**
   ```bash
   ares-generate --template basic webos-tv-app
   cd webos-tv-app
   npm install
   ```

3. **Basic App Structure**
   - Create component architecture
   - Set up routing system
   - Implement basic UI framework

#### Key Deliverables
- Working WebOS app skeleton
- Basic navigation structure
- Initial UI components

### Phase 2: Core Features (Week 3-5)

#### Device Registration System
```javascript
class DeviceService {
  async registerDevice() {
    const deviceInfo = await this.getDeviceInfo();
    const registrationData = {
      deviceId: deviceInfo.uuid,
      model: deviceInfo.modelName,
      firmware: deviceInfo.firmwareVersion,
      timestamp: new Date().toISOString()
    };
    
    return await this.apiCall('/api/devices/register', registrationData);
  }
}
```

#### Layout Management
```javascript
class LayoutManager {
  constructor() {
    this.layouts = {
      'single': new SingleZoneLayout(),
      'twoColumn': new TwoColumnLayout(),
      'grid': new GridLayout(),
      'custom': new CustomLayout()
    };
  }
  
  async applyLayout(layoutType, composition) {
    const layout = this.layouts[layoutType];
    return await layout.render(composition);
  }
}
```

#### Key Deliverables
- Device registration flow
- API communication layer
- Basic layout system
- Local storage implementation

### Phase 3: Advanced Features (Week 6-8)

#### Zone-Based Content Rendering
```javascript
class ZoneRenderer {
  async renderZone(zoneConfig, content) {
    const zone = this.createZone(zoneConfig);
    
    switch(content.type) {
      case 'image':
        return this.renderImage(zone, content);
      case 'video':
        return this.renderVideo(zone, content);
      case 'web':
        return this.renderWebContent(zone, content);
      case 'text':
        return this.renderText(zone, content);
    }
  }
}
```

#### Real-time Updates
- WebSocket connection management
- Content synchronization
- Layout change notifications
- Error handling and reconnection

#### Key Deliverables
- Complete zone management system
- Real-time content updates
- Multiple layout templates
- Content type support

### Phase 4: TV Optimization (Week 9-10)

#### Performance Optimization
- Memory management for continuous operation
- GPU acceleration for smooth animations
- Content preloading and caching
- Resource cleanup procedures

#### TV-Specific Features
```javascript
class TVOptimizations {
  // Safe area calculations for different TV models
  calculateSafeArea() {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    return {
      left: screenWidth * 0.05,
      right: screenWidth * 0.95,
      top: screenHeight * 0.05,
      bottom: screenHeight * 0.95
    };
  }
  
  // Text sizing for TV viewing distances
  calculateOptimalFontSize(distance = '3m') {
    const baseSizes = {
      '2m': { small: 24, medium: 32, large: 48 },
      '3m': { small: 32, medium: 42, large: 60 },
      '4m': { small: 40, medium: 52, large: 72 }
    };
    return baseSizes[distance] || baseSizes['3m'];
  }
}
```

#### Key Deliverables
- TV-optimized performance
- Safe area implementation
- Focus management system
- Remote control integration

### Phase 5: Testing & Deployment (Week 11-12)

#### Testing Strategy
1. **Emulator Testing**
   ```bash
   ares-launch --device emulator com.company.signage
   ```

2. **Device Testing**
   ```bash
   ares-install --device tv webos-tv-app.ipk
   ares-launch --device tv com.company.signage
   ```

3. **Performance Testing**
   - 24/7 operation simulation
   - Memory leak detection
   - Network failure recovery
   - Content loading stress tests

#### Deployment Process
```bash
# Build for production
npm run build

# Package the app
ares-package dist/

# Install on target devices
ares-install --device tv com.company.signage_1.0.0_all.ipk
```

## 5. Technical Requirements

### 5.1 Hardware Requirements
- **Minimum**: WebOS 3.0, 1GB RAM
- **Recommended**: WebOS 6.0+, 2GB RAM
- **Network**: Stable internet connection
- **Storage**: 100MB free space

### 5.2 Performance Targets
- **App Launch**: < 3 seconds
- **Layout Switch**: < 1 second
- **Content Load**: < 5 seconds
- **Memory Usage**: < 200MB
- **CPU Usage**: < 30% average

### 5.3 Supported Content Types
- **Images**: JPEG, PNG, GIF, WebP
- **Videos**: MP4, WebM (H.264/H.265)
- **Web Content**: HTML5, CSS3, JavaScript
- **Text**: Rich text with formatting
- **Data**: JSON-based dynamic content

## 6. User Interface Design

### 6.1 Design Principles
- **TV-First**: Optimized for 10-foot viewing
- **High Contrast**: Readable from distance
- **Large Touch Targets**: Remote-friendly navigation
- **Minimal Text**: Clear, concise messaging
- **Safe Areas**: Content within TV boundaries

### 6.2 Navigation Patterns
- **Grid Navigation**: D-pad friendly layouts
- **Focus Indicators**: Clear visual feedback
- **Breadcrumbs**: Current location awareness
- **Quick Actions**: Color button shortcuts

### 6.3 Error Handling
- **Connection Lost**: Offline mode activation
- **Content Failed**: Fallback content display
- **API Errors**: User-friendly messages
- **Recovery Actions**: Automatic retry mechanisms

## 7. Security Considerations

### 7.1 Data Protection
- Device ID encryption
- Secure API communication (HTTPS)
- Local data encryption for sensitive content
- Content access validation

### 7.2 Network Security
- Certificate pinning for API calls
- Request signing for authentication
- Rate limiting protection
- Input validation and sanitization

## 8. Maintenance & Updates

### 8.1 Update Mechanism
- Over-the-air update capability
- Rollback functionality
- Update scheduling during low-usage hours
- Version compatibility checks

### 8.2 Monitoring & Analytics
- Device health reporting
- Performance metrics collection
- Error reporting and logging
- Usage analytics (privacy-compliant)

## 9. Success Metrics

### 9.1 Technical KPIs
- App stability: 99.9% uptime
- Performance: <3s load times
- Memory efficiency: <200MB usage
- Network efficiency: Optimized bandwidth usage

### 9.2 User Experience KPIs
- Registration success rate: >95%
- Content display accuracy: >99%
- Layout switching reliability: >99%
- Remote control responsiveness: <100ms

## 10. Future Enhancements

### 10.1 Planned Features
- Voice control integration
- Multi-device synchronization
- Advanced analytics dashboard
- AI-powered content optimization
- Interactive content support

### 10.2 Technology Upgrades
- WebOS 7.0+ feature utilization
- HDR content support
- 4K/8K optimization
- Advanced graphics capabilities
- IoT device integration

---

*This development plan provides a comprehensive roadmap for building a robust, TV-optimized WebOS application with dynamic layout capabilities and real-time content management.*