import React, { useRef, useEffect, useState } from 'react';
import OpenSeadragon from 'openseadragon';
import './ImageViewer.css';

const ImageViewer = ({
  image,
  annotations = [],
  selectedAnnotation,
  onAnnotationSelect,
  onAnnotationCreate,
  onAnnotationUpdate,
  onAnnotationDelete,
  settings,
  isLoading
}) => {
  const viewerRef = useRef(null);
  const containerRef = useRef(null);
  const [viewer, setViewer] = useState(null);
  const [currentTool, setCurrentTool] = useState('pan');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingAnnotation, setDrawingAnnotation] = useState(null);
  const [overlays, setOverlays] = useState([]);

  // Initialize OpenSeadragon viewer
  useEffect(() => {
    if (!containerRef.current || viewer) return;

    const osdViewer = OpenSeadragon({
      element: containerRef.current,
      prefixUrl: '/assets/openseadragon/',
      showNavigationControl: true,
      showNavigator: true,
      navigatorPosition: 'BOTTOM_RIGHT',
      navigatorHeight: 120,
      navigatorWidth: 160,
      showRotationControl: true,
      showFullPageControl: true,
      showHomeControl: true,
      showZoomControl: true,
      mouseNavEnabled: true,
      keyboardNavEnabled: true,
      animationTime: 0.5,
      blendTime: 0.1,
      constrainDuringPan: true,
      maxZoomPixelRatio: settings.quality === 'high' ? 2.0 : 1.5,
      minZoomLevel: 0.5,
      maxZoomLevel: 25,
      visibilityRatio: 0.8,
      springStiffness: 8.0,
      zoomPerClick: 2.0,
      zoomPerScroll: 1.3,
      gestureSettingsMouse: {
        clickToZoom: false,
        dblClickToZoom: true,
        pinchToZoom: true,
        flickEnabled: true
      },
      gestureSettingsTouch: {
        clickToZoom: false,
        dblClickToZoom: true,
        pinchToZoom: true,
        flickEnabled: true
      }
    });

    // Add event listeners
    osdViewer.addHandler('canvas-click', handleCanvasClick);
    osdViewer.addHandler('canvas-drag', handleCanvasDrag);
    osdViewer.addHandler('canvas-drag-end', handleCanvasDragEnd);
    osdViewer.addHandler('zoom', handleZoom);
    osdViewer.addHandler('pan', handlePan);
    osdViewer.addHandler('tile-loaded', handleTileLoaded);

    setViewer(osdViewer);

    return () => {
      if (osdViewer) {
        osdViewer.destroy();
      }
    };
  }, []);

  // Load image when changed
  useEffect(() => {
    if (viewer && image) {
      loadImageIntoViewer(image);
    }
  }, [viewer, image]);

  // Update annotations overlay when annotations change
  useEffect(() => {
    if (viewer && annotations) {
      updateAnnotationOverlays();
    }
  }, [viewer, annotations, selectedAnnotation]);

  const loadImageIntoViewer = (imageData) => {
    if (!imageData.tile_base_url) {
      // Load static image
      viewer.open({
        type: 'image',
        url: imageData.original_url,
        buildPyramid: false
      });
    } else {
      // Load tiled image
      const tileSource = createTileSource(imageData);
      viewer.open(tileSource);
    }
  };

  const createTileSource = (imageData) => {
    return {
      type: 'zoomifytileservice',
      width: imageData.width,
      height: imageData.height,
      tileSize: imageData.tile_size || 256,
      tileOverlap: 0,
      minLevel: imageData.min_zoom_level || 0,
      maxLevel: imageData.max_zoom_level || 18,
      getTileUrl: function(level, x, y) {
        return `${imageData.tile_base_url}/${level}/${x}/${y}.jpg`;
      }
    };
  };

  const handleCanvasClick = (event) => {
    if (currentTool === 'pan') return;

    const webPoint = event.position;
    const viewportPoint = viewer.viewport.pointFromPixel(webPoint);
    const imagePoint = viewer.viewport.viewportToImageCoordinates(viewportPoint);

    switch (currentTool) {
      case 'point':
        createPointAnnotation(imagePoint);
        break;
      case 'rectangle':
        startRectangleAnnotation(imagePoint);
        break;
      case 'polygon':
        addPolygonPoint(imagePoint);
        break;
      default:
        break;
    }
  };

  const handleCanvasDrag = (event) => {
    if (currentTool !== 'rectangle' || !isDrawing) return;

    updateDrawingAnnotation(event.position);
  };

  const handleCanvasDragEnd = (event) => {
    if (currentTool === 'rectangle' && isDrawing) {
      finishRectangleAnnotation(event.position);
    }
  };

  const handleZoom = (event) => {
    // Update annotation overlay positions
    updateAnnotationOverlays();
  };

  const handlePan = (event) => {
    // Update annotation overlay positions
    updateAnnotationOverlays();
  };

  const handleTileLoaded = (event) => {
    // Handle progressive loading feedback
    console.log('Tile loaded:', event);
  };

  const createPointAnnotation = (imagePoint) => {
    const annotation = {
      type: 'point',
      coordinates: {
        x: imagePoint.x,
        y: imagePoint.y
      },
      properties: {
        title: 'New Point Annotation',
        description: '',
        category: 'general'
      }
    };

    onAnnotationCreate(annotation);
  };

  const startRectangleAnnotation = (startPoint) => {
    setIsDrawing(true);
    setDrawingAnnotation({
      type: 'rectangle',
      startPoint: startPoint,
      currentPoint: startPoint
    });
  };

  const updateDrawingAnnotation = (currentWebPoint) => {
    if (!drawingAnnotation) return;

    const viewportPoint = viewer.viewport.pointFromPixel(currentWebPoint);
    const imagePoint = viewer.viewport.viewportToImageCoordinates(viewportPoint);

    setDrawingAnnotation(prev => ({
      ...prev,
      currentPoint: imagePoint
    }));
  };

  const finishRectangleAnnotation = (endWebPoint) => {
    if (!drawingAnnotation) return;

    const viewportPoint = viewer.viewport.pointFromPixel(endWebPoint);
    const endImagePoint = viewer.viewport.viewportToImageCoordinates(viewportPoint);

    const annotation = {
      type: 'rectangle',
      coordinates: {
        x: Math.min(drawingAnnotation.startPoint.x, endImagePoint.x),
        y: Math.min(drawingAnnotation.startPoint.y, endImagePoint.y),
        width: Math.abs(endImagePoint.x - drawingAnnotation.startPoint.x),
        height: Math.abs(endImagePoint.y - drawingAnnotation.startPoint.y)
      },
      properties: {
        title: 'New Rectangle Annotation',
        description: '',
        category: 'general'
      }
    };

    onAnnotationCreate(annotation);
    
    setIsDrawing(false);
    setDrawingAnnotation(null);
  };

  const updateAnnotationOverlays = () => {
    // Clear existing overlays
    overlays.forEach(overlay => viewer.removeOverlay(overlay.element));
    
    const newOverlays = [];

    annotations.forEach(annotation => {
      const overlay = createAnnotationOverlay(annotation);
      if (overlay) {
        viewer.addOverlay(overlay);
        newOverlays.push(overlay);
      }
    });

    setOverlays(newOverlays);
  };

  const createAnnotationOverlay = (annotation) => {
    const element = document.createElement('div');
    element.className = `annotation-overlay annotation-${annotation.type}`;
    
    if (selectedAnnotation?.id === annotation.id) {
      element.classList.add('selected');
    }

    if (annotation.ai_generated) {
      element.classList.add('ai-generated');
    }

    element.addEventListener('click', (e) => {
      e.stopPropagation();
      onAnnotationSelect(annotation);
    });

    // Add confidence indicator for AI annotations
    if (annotation.ai_generated && annotation.confidence) {
      const confidenceBar = document.createElement('div');
      confidenceBar.className = 'confidence-bar';
      confidenceBar.style.width = `${annotation.confidence * 100}%`;
      element.appendChild(confidenceBar);
    }

    // Add label
    const label = document.createElement('div');
    label.className = 'annotation-label';
    label.textContent = annotation.properties?.title || annotation.type;
    element.appendChild(label);

    let location, placement;

    switch (annotation.type) {
      case 'point':
        location = viewer.viewport.imageToViewportCoordinates(
          annotation.coordinates.x,
          annotation.coordinates.y
        );
        placement = OpenSeadragon.Placement.CENTER;
        element.style.width = '20px';
        element.style.height = '20px';
        break;

      case 'rectangle':
        location = viewer.viewport.imageToViewportRectangle(
          annotation.coordinates.x,
          annotation.coordinates.y,
          annotation.coordinates.width,
          annotation.coordinates.height
        );
        placement = OpenSeadragon.Placement.TOP_LEFT;
        break;

      case 'polygon':
        // For polygons, use the first point as location
        const firstPoint = annotation.coordinates.points[0];
        location = viewer.viewport.imageToViewportCoordinates(
          firstPoint.x,
          firstPoint.y
        );
        placement = OpenSeadragon.Placement.CENTER;
        
        // Create SVG for polygon outline
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        
        const points = annotation.coordinates.points.map(p => {
          const viewportPoint = viewer.viewport.imageToViewportCoordinates(p.x, p.y);
          return `${viewportPoint.x},${viewportPoint.y}`;
        }).join(' ');
        
        polygon.setAttribute('points', points);
        svg.appendChild(polygon);
        element.appendChild(svg);
        break;

      default:
        return null;
    }

    return {
      element: element,
      location: location,
      placement: placement,
      checkResize: false
    };
  };

  const handleToolChange = (tool) => {
    setCurrentTool(tool);
    setIsDrawing(false);
    setDrawingAnnotation(null);
    
    // Update cursor
    const canvas = viewer.canvas;
    switch (tool) {
      case 'pan':
        canvas.style.cursor = 'grab';
        break;
      case 'point':
      case 'rectangle':
      case 'polygon':
        canvas.style.cursor = 'crosshair';
        break;
      default:
        canvas.style.cursor = 'default';
    }
  };

  const handleZoomIn = () => {
    if (viewer) {
      viewer.viewport.zoomBy(2.0);
    }
  };

  const handleZoomOut = () => {
    if (viewer) {
      viewer.viewport.zoomBy(0.5);
    }
  };

  const handleResetView = () => {
    if (viewer) {
      viewer.viewport.goHome();
    }
  };

  const handleFullscreen = () => {
    if (viewer) {
      viewer.setFullScreen(!viewer.isFullPage());
    }
  };

  return (
    <div className="image-viewer">
      {/* Toolbar */}
      <div className="viewer-toolbar">
        <div className="toolbar-section">
          <button
            className={`tool-btn ${currentTool === 'pan' ? 'active' : ''}`}
            onClick={() => handleToolChange('pan')}
            title="Pan (Space)"
          >
            🤚 Pan
          </button>
          <button
            className={`tool-btn ${currentTool === 'point' ? 'active' : ''}`}
            onClick={() => handleToolChange('point')}
            title="Point Annotation"
          >
            📍 Point
          </button>
          <button
            className={`tool-btn ${currentTool === 'rectangle' ? 'active' : ''}`}
            onClick={() => handleToolChange('rectangle')}
            title="Rectangle Annotation"
          >
            ⬜ Rectangle
          </button>
          <button
            className={`tool-btn ${currentTool === 'polygon' ? 'active' : ''}`}
            onClick={() => handleToolChange('polygon')}
            title="Polygon Annotation"
          >
            🔶 Polygon
          </button>
        </div>

        <div className="toolbar-section">
          <button onClick={handleZoomIn} title="Zoom In">🔍+</button>
          <button onClick={handleZoomOut} title="Zoom Out">🔍-</button>
          <button onClick={handleResetView} title="Reset View">🏠</button>
          <button onClick={handleFullscreen} title="Fullscreen">⛶</button>
        </div>

        <div className="toolbar-section">
          <div className="image-info">
            {image && (
              <span>
                {image.title} • {image.width}×{image.height}px
                {image.sol_number && ` • Sol ${image.sol_number}`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="viewer-loading">
          <div className="loading-spinner"></div>
          <div>Loading image...</div>
        </div>
      )}

      {/* OpenSeadragon container */}
      <div ref={containerRef} className="osd-container"></div>

      {/* Drawing overlay for temporary annotations */}
      {drawingAnnotation && (
        <div className="drawing-overlay">
          {/* Render temporary drawing shapes */}
        </div>
      )}

      {/* Keyboard shortcuts help */}
      <div className="keyboard-shortcuts">
        <div className="shortcut">
          <kbd>Space</kbd> Pan mode
        </div>
        <div className="shortcut">
          <kbd>+</kbd> Zoom in
        </div>
        <div className="shortcut">
          <kbd>-</kbd> Zoom out
        </div>
        <div className="shortcut">
          <kbd>H</kbd> Home view
        </div>
        <div className="shortcut">
          <kbd>F</kbd> Fullscreen
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;