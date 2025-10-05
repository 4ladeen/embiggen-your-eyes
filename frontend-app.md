import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

// Import components
import ImageViewer from './components/ImageViewer';
import Sidebar from './components/Sidebar';
import AnnotationPanel from './components/AnnotationPanel';
import Timeline from './components/Timeline';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';

// Import services
import { ImageService } from './services/ImageService';
import { AnnotationService } from './services/AnnotationService';
import { WebSocketService } from './services/WebSocketService';
import { NASAService } from './services/NASAService';

// Import utilities
import { useLocalStorage } from './hooks/useLocalStorage';
import { useWebSocket } from './hooks/useWebSocket';

function App() {
  // State management
  const [isLoading, setIsLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(null);
  const [images, setImages] = useState([]);
  const [missions, setMissions] = useState([]);
  const [annotations, setAnnotations] = useState([]);
  const [selectedAnnotation, setSelectedAnnotation] = useState(null);
  const [timelineData, setTimelineData] = useState([]);
  const [currentTimeIndex, setCurrentTimeIndex] = useState(0);
  const [isTimelinePlaying, setIsTimelinePlaying] = useState(false);
  const [viewMode, setViewMode] = useState('explorer'); // explorer, timeline, discovery, collaborate
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [annotationPanelOpen, setAnnotationPanelOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useLocalStorage('nasa-explorer-settings', {
    theme: 'dark',
    quality: 'auto',
    enableGPU: true,
    showAIFeatures: true,
    confidenceThreshold: 70
  });

  // Services
  const imageService = useRef(new ImageService());
  const annotationService = useRef(new AnnotationService());
  const nasaService = useRef(new NASAService());
  const wsService = useRef(new WebSocketService());

  // WebSocket connection
  const { isConnected, sendMessage } = useWebSocket('ws://localhost:3001', {
    onMessage: handleWebSocketMessage,
    onConnect: () => console.log('WebSocket connected'),
    onDisconnect: () => console.log('WebSocket disconnected')
  });

  // Initialize application
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      
      // Load initial data
      const [missionsData, imagesData] = await Promise.all([
        nasaService.current.getMissions(),
        imageService.current.getImages({ limit: 50 })
      ]);
      
      setMissions(missionsData);
      setImages(imagesData);
      
      // Load first image if available
      if (imagesData.length > 0) {
        await loadImage(imagesData[0]);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to initialize app:', error);
      setIsLoading(false);
    }
  };

  const loadImage = async (image) => {
    try {
      setIsLoading(true);
      
      // Load image details and tiles
      const imageDetails = await imageService.current.getImageDetails(image.id);
      setCurrentImage(imageDetails);
      
      // Load annotations for this image
      const imageAnnotations = await annotationService.current.getAnnotations(image.id);
      setAnnotations(imageAnnotations);
      
      // Load time-series data if available
      if (imageDetails.sequence_id) {
        const sequenceData = await imageService.current.getImageSequence(imageDetails.sequence_id);
        setTimelineData(sequenceData.images);
        
        // Find current image index in sequence
        const currentIndex = sequenceData.images.findIndex(img => img.id === image.id);
        setCurrentTimeIndex(currentIndex >= 0 ? currentIndex : 0);
      } else {
        setTimelineData([]);
        setCurrentTimeIndex(0);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load image:', error);
      setIsLoading(false);
    }
  };

  const handleWebSocketMessage = useCallback((message) => {
    const data = JSON.parse(message.data);
    
    switch (data.type) {
      case 'annotation_created':
        if (data.imageId === currentImage?.id) {
          setAnnotations(prev => [...prev, data.annotation]);
        }
        break;
      
      case 'annotation_updated':
        if (data.imageId === currentImage?.id) {
          setAnnotations(prev => 
            prev.map(ann => ann.id === data.annotation.id ? data.annotation : ann)
          );
        }
        break;
      
      case 'annotation_deleted':
        if (data.imageId === currentImage?.id) {
          setAnnotations(prev => prev.filter(ann => ann.id !== data.annotationId));
        }
        break;
      
      case 'user_cursor':
        // Handle collaborative cursor updates
        break;
      
      default:
        console.log('Unknown WebSocket message:', data);
    }
  }, [currentImage?.id]);

  const handleImageSelect = (image) => {
    loadImage(image);
  };

  const handleAnnotationCreate = async (annotationData) => {
    try {
      const newAnnotation = await annotationService.current.createAnnotation({
        ...annotationData,
        imageId: currentImage.id
      });
      
      setAnnotations(prev => [...prev, newAnnotation]);
      
      // Broadcast to other users
      if (isConnected) {
        sendMessage({
          type: 'annotation_created',
          imageId: currentImage.id,
          annotation: newAnnotation
        });
      }
      
      return newAnnotation;
    } catch (error) {
      console.error('Failed to create annotation:', error);
      throw error;
    }
  };

  const handleAnnotationUpdate = async (annotationId, updates) => {
    try {
      const updatedAnnotation = await annotationService.current.updateAnnotation(
        annotationId, 
        updates
      );
      
      setAnnotations(prev => 
        prev.map(ann => ann.id === annotationId ? updatedAnnotation : ann)
      );
      
      // Broadcast to other users
      if (isConnected) {
        sendMessage({
          type: 'annotation_updated',
          imageId: currentImage.id,
          annotation: updatedAnnotation
        });
      }
      
      return updatedAnnotation;
    } catch (error) {
      console.error('Failed to update annotation:', error);
      throw error;
    }
  };

  const handleAnnotationDelete = async (annotationId) => {
    try {
      await annotationService.current.deleteAnnotation(annotationId);
      
      setAnnotations(prev => prev.filter(ann => ann.id !== annotationId));
      
      // Broadcast to other users
      if (isConnected) {
        sendMessage({
          type: 'annotation_deleted',
          imageId: currentImage.id,
          annotationId
        });
      }
    } catch (error) {
      console.error('Failed to delete annotation:', error);
      throw error;
    }
  };

  const handleTimelineChange = (index) => {
    if (timelineData[index]) {
      setCurrentTimeIndex(index);
      loadImage(timelineData[index]);
    }
  };

  const handleTimelinePlay = () => {
    setIsTimelinePlaying(true);
    
    const playInterval = setInterval(() => {
      setCurrentTimeIndex(current => {
        const next = current + 1;
        if (next >= timelineData.length) {
          setIsTimelinePlaying(false);
          clearInterval(playInterval);
          return current;
        }
        
        // Load next image
        loadImage(timelineData[next]);
        return next;
      });
    }, 2000); // 2 seconds per frame
  };

  const handleTimelinePause = () => {
    setIsTimelinePlaying(false);
  };

  const handleSearchImages = async (query) => {
    try {
      const searchResults = await imageService.current.searchImages(query);
      setImages(searchResults);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleDiscoverFeatures = async () => {
    if (!currentImage) return;
    
    try {
      const features = await imageService.current.discoverFeatures(currentImage.id);
      
      // Convert discovered features to annotations
      const featureAnnotations = features.map(feature => ({
        id: `ai_${Date.now()}_${Math.random()}`,
        type: 'ai_detection',
        coordinates: feature.coordinates,
        properties: {
          category: feature.category,
          confidence: feature.confidence,
          description: feature.description
        },
        aiGenerated: true,
        verified: false
      }));
      
      setAnnotations(prev => [...prev, ...featureAnnotations]);
    } catch (error) {
      console.error('Feature discovery failed:', error);
    }
  };

  if (isLoading && !currentImage) {
    return <LoadingScreen />;
  }

  return (
    <div className={`app ${settings.theme}`}>
      <Header
        user={user}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onSearch={handleSearchImages}
        onDiscoverFeatures={handleDiscoverFeatures}
        settings={settings}
        onSettingsChange={setSettings}
      />
      
      <div className="app-body">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          missions={missions}
          images={images}
          currentImage={currentImage}
          onImageSelect={handleImageSelect}
          viewMode={viewMode}
        />
        
        <main className="main-content">
          {currentImage && (
            <ImageViewer
              image={currentImage}
              annotations={annotations}
              selectedAnnotation={selectedAnnotation}
              onAnnotationSelect={setSelectedAnnotation}
              onAnnotationCreate={handleAnnotationCreate}
              onAnnotationUpdate={handleAnnotationUpdate}
              onAnnotationDelete={handleAnnotationDelete}
              settings={settings}
              isLoading={isLoading}
            />
          )}
        </main>
        
        {annotationPanelOpen && (
          <AnnotationPanel
            open={annotationPanelOpen}
            onToggle={() => setAnnotationPanelOpen(!annotationPanelOpen)}
            annotations={annotations}
            selectedAnnotation={selectedAnnotation}
            onAnnotationSelect={setSelectedAnnotation}
            onAnnotationUpdate={handleAnnotationUpdate}
            onAnnotationDelete={handleAnnotationDelete}
            currentImage={currentImage}
          />
        )}
      </div>
      
      {timelineData.length > 0 && (
        <Timeline
          data={timelineData}
          currentIndex={currentTimeIndex}
          isPlaying={isTimelinePlaying}
          onIndexChange={handleTimelineChange}
          onPlay={handleTimelinePlay}
          onPause={handleTimelinePause}
        />
      )}
    </div>
  );
}

export default App;