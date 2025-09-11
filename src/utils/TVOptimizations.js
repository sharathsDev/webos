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
