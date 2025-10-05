// NASA Image Explorer - Real Mars Surface Integration
class NASAImageExplorer {
    constructor() {
        this.isLoading = true;
        this.currentZoom = 1;
        this.currentX = 0;
        this.currentY = 0;
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };
        this.currentMission = 'perseverance';
        this.currentSol = 1234;
        this.isPlaying = false;
        
        // Real NASA image data
        this.realImages = {
            mainViewer: "image:218",
            perseveranceCard: "image:218", 
            curiosityCard: "image:222",
            hubbleCard: "image:217"
        };
        
        this.init();
    }

    init() {
        this.startSpectacularLoading();
        this.setupEventListeners();
        this.preloadRealImages();
    }

    // Preload real NASA images for smooth experience
    preloadRealImages() {
        const imageUrls = Object.values(this.realImages);
        imageUrls.forEach(url => {
            const img = new Image();
            img.src = url;
        });
    }

    // Spectacular Loading Sequence
    startSpectacularLoading() {
        const progressFill = document.querySelector('.progress-fill');
        const progressPercent = document.querySelector('.progress-percent');
        const loadingMessages = [
            "Loading real Mars imagery...",
            "Processing Perseverance rover data...",
            "Calibrating surface analysis...",
            "Initializing interactive features...",
            "Preparing Mars exploration...",
            "Ready to explore the Red Planet!"
        ];

        let progress = 0;
        let messageIndex = 0;
        const loadingMessage = document.querySelector('.loading-message');

        const updateProgress = () => {
            progress += Math.random() * 15 + 5;
            if (progress > 100) progress = 100;

            progressFill.style.width = `${progress}%`;
            progressPercent.textContent = `${Math.round(progress)}%`;

            // Change message every 20% progress
            const newMessageIndex = Math.floor(progress / 20);
            if (newMessageIndex !== messageIndex && newMessageIndex < loadingMessages.length) {
                messageIndex = newMessageIndex;
                this.typewriterEffect(loadingMessage, loadingMessages[messageIndex]);
            }

            if (progress >= 100) {
                setTimeout(() => {
                    this.completeLoading();
                }, 800);
            } else {
                setTimeout(updateProgress, 200 + Math.random() * 300);
            }
        };

        setTimeout(updateProgress, 2000);
    }

    typewriterEffect(element, text) {
        element.style.width = '0';
        element.textContent = text;
        element.style.animation = 'none';
        
        setTimeout(() => {
            element.style.animation = `typewriter 1.5s steps(${text.length}) forwards`;
        }, 50);
    }

    completeLoading() {
        const loadingScreen = document.getElementById('loadingScreen');
        const mainApp = document.getElementById('mainApp');

        // Fade out loading screen with spectacular effect
        loadingScreen.style.animation = 'fadeOutSpectacular 1.5s ease-in-out forwards';
        
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            mainApp.classList.remove('hidden');
            
            // Trigger main app entrance animation
            setTimeout(() => {
                mainApp.classList.add('show');
                this.isLoading = false;
                this.startMainAppAnimations();
            }, 100);
        }, 1500);
    }

    startMainAppAnimations() {
        // Animate mission cards with staggered delays
        const missionCards = document.querySelectorAll('.mission-card');
        missionCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 150 + 500);
        });

        // Animate feature items
        const featureItems = document.querySelectorAll('.feature-item');
        featureItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.5s ease-out';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 100 + 1000);
        });

        // Animate annotations on the real Mars image
        setTimeout(() => {
            this.animateAnnotations();
        }, 1500);

        // Show notification that real Mars image is loaded
        this.showRealImageNotification();
    }

    showRealImageNotification() {
        const notification = document.createElement('div');
        notification.innerHTML = `
            <div style="
                position: fixed;
                top: 80px;
                right: 20px;
                background: rgba(0, 229, 255, 0.1);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(0, 229, 255, 0.3);
                border-radius: 12px;
                padding: 16px 20px;
                color: #00E5FF;
                font-family: 'Orbitron', monospace;
                font-size: 14px;
                z-index: 1001;
                animation: slideInRight 0.5s ease-out;
                box-shadow: 0 10px 30px rgba(0, 229, 255, 0.2);
            ">
                ✨ Real Mars Surface Image Loaded<br>
                <span style="font-size: 12px; opacity: 0.8;">Authentic Perseverance Rover Photography</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s ease-in forwards';
            setTimeout(() => notification.remove(), 500);
        }, 4000);
    }

    animateAnnotations() {
        const annotations = document.querySelectorAll('.annotation');
        annotations.forEach((annotation, index) => {
            annotation.style.opacity = '0';
            annotation.style.transform = 'scale(0)';
            
            setTimeout(() => {
                annotation.style.transition = 'all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
                annotation.style.opacity = '1';
                annotation.style.transform = 'scale(1)';
            }, index * 200);
        });
    }

    setupEventListeners() {
        // Mission card interactions
        document.querySelectorAll('.mission-card').forEach(card => {
            card.addEventListener('click', (e) => {
                this.selectMission(card.dataset.mission);
            });

            card.addEventListener('mouseenter', () => {
                this.addHoverGlow(card);
            });

            card.addEventListener('mouseleave', () => {
                this.removeHoverGlow(card);
            });
        });

        // Image viewer controls for real Mars image
        document.getElementById('zoomIn')?.addEventListener('click', () => {
            this.zoomRealMarsImage(1.5);
        });

        document.getElementById('zoomOut')?.addEventListener('click', () => {
            this.zoomRealMarsImage(0.75);
        });

        document.getElementById('zoomReset')?.addEventListener('click', () => {
            this.resetRealImageView();
        });

        document.getElementById('annotateBtn')?.addEventListener('click', () => {
            this.toggleAnnotationMode();
        });

        document.getElementById('fullscreenBtn')?.addEventListener('click', () => {
            this.toggleFullscreen();
        });

        // Image viewer drag functionality for real Mars image
        const imageViewer = document.getElementById('imageViewer');
        if (imageViewer) {
            imageViewer.addEventListener('mousedown', this.startDrag.bind(this));
            imageViewer.addEventListener('mousemove', this.drag.bind(this));
            imageViewer.addEventListener('mouseup', this.endDrag.bind(this));
            imageViewer.addEventListener('mouseleave', this.endDrag.bind(this));
            
            // Touch support
            imageViewer.addEventListener('touchstart', this.startDrag.bind(this));
            imageViewer.addEventListener('touchmove', this.drag.bind(this));
            imageViewer.addEventListener('touchend', this.endDrag.bind(this));

            // Wheel zoom for real Mars image
            imageViewer.addEventListener('wheel', (e) => {
                e.preventDefault();
                const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
                this.zoomRealMarsImage(zoomFactor);
            });
        }

        // Annotation interactions
        document.querySelectorAll('.annotation').forEach(annotation => {
            annotation.addEventListener('mouseenter', () => {
                this.showAnnotationPopup(annotation);
            });

            annotation.addEventListener('mouseleave', () => {
                this.hideAnnotationPopup(annotation);
            });

            annotation.addEventListener('click', () => {
                this.selectAnnotation(annotation);
            });
        });

        // Timeline controls
        document.getElementById('playBtn')?.addEventListener('click', () => {
            this.toggleTimelinePlayback();
        });

        document.getElementById('prevBtn')?.addEventListener('click', () => {
            this.previousTimelineItem();
        });

        document.getElementById('nextBtn')?.addEventListener('click', () => {
            this.nextTimelineItem();
        });

        // Timeline item selection
        document.querySelectorAll('.timeline-item').forEach(item => {
            item.addEventListener('click', () => {
                this.selectTimelineItem(item.dataset.sol);
            });
        });

        // Search functionality
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('focus', () => {
                this.focusSearchInput(searchInput);
            });

            searchInput.addEventListener('blur', () => {
                this.blurSearchInput(searchInput);
            });

            searchInput.addEventListener('input', (e) => {
                this.performSearch(e.target.value);
            });
        }

        // Responsive menu toggle (for mobile)
        this.setupResponsiveHandlers();
    }

    selectMission(missionId) {
        // Remove active class from all cards
        document.querySelectorAll('.mission-card').forEach(card => {
            card.classList.remove('active');
        });

        // Add active class to selected card
        const selectedCard = document.querySelector(`[data-mission="${missionId}"]`);
        if (selectedCard) {
            selectedCard.classList.add('active');
            this.currentMission = missionId;
            
            // Animate the selection with a spectacular glow effect
            this.createSelectionGlow(selectedCard);
            
            // Update the real image view based on mission
            this.loadRealMissionImage(missionId);
        }
    }

    loadRealMissionImage(missionId) {
        const marsImage = document.getElementById('marsImage');
        
        // Create loading transition effect
        marsImage.style.opacity = '0.3';
        marsImage.style.filter = 'blur(3px)';
        marsImage.style.transition = 'all 0.5s ease';

        setTimeout(() => {
            // Update background to real NASA image based on mission
            const imageUrl = this.realImages[missionId + 'Card'] || this.realImages.mainViewer;
            marsImage.style.backgroundImage = `url('${imageUrl}')`;
            
            // Update minimap too
            const minimapView = document.querySelector('.minimap-view');
            if (minimapView) {
                minimapView.style.backgroundImage = `url('${imageUrl}')`;
            }
            
            marsImage.style.opacity = '1';
            marsImage.style.filter = 'blur(0px)';
            
            // Show which real image is now loaded
            this.showImageChangeNotification(missionId);
        }, 500);
    }

    showImageChangeNotification(missionId) {
        const missionNames = {
            perseverance: 'Mars 2020 Perseverance',
            curiosity: 'Curiosity Rover', 
            hubble: 'Hubble Space Telescope',
            landsat: 'Landsat Program'
        };
        
        const notification = document.createElement('div');
        notification.innerHTML = `
            <div style="
                position: fixed;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(11, 20, 38, 0.95);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(0, 229, 255, 0.3);
                border-radius: 8px;
                padding: 12px 20px;
                color: #00E5FF;
                font-family: 'Orbitron', monospace;
                font-size: 14px;
                z-index: 1001;
                animation: bounceInUp 0.6s ease-out;
            ">
                📸 Real ${missionNames[missionId]} Image Loaded
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.5s ease-in forwards';
            setTimeout(() => notification.remove(), 500);
        }, 2500);
    }

    createSelectionGlow(element) {
        const glow = document.createElement('div');
        glow.style.position = 'absolute';
        glow.style.top = '-5px';
        glow.style.left = '-5px';
        glow.style.right = '-5px';
        glow.style.bottom = '-5px';
        glow.style.background = 'linear-gradient(45deg, rgba(0, 229, 255, 0.3), rgba(30, 136, 229, 0.3))';
        glow.style.borderRadius = '17px';
        glow.style.zIndex = '-1';
        glow.style.opacity = '0';
        glow.style.transition = 'opacity 0.5s ease';
        
        element.style.position = 'relative';
        element.appendChild(glow);
        
        setTimeout(() => {
            glow.style.opacity = '1';
        }, 50);
        
        setTimeout(() => {
            glow.style.opacity = '0';
            setTimeout(() => {
                glow.remove();
            }, 500);
        }, 2000);
    }

    addHoverGlow(card) {
        card.style.boxShadow = '0 10px 30px rgba(0, 229, 255, 0.3), 0 0 20px rgba(0, 229, 255, 0.2)';
    }

    removeHoverGlow(card) {
        if (!card.classList.contains('active')) {
            card.style.boxShadow = '';
        }
    }

    // Real Mars Image Controls
    zoomRealMarsImage(factor) {
        this.currentZoom *= factor;
        this.currentZoom = Math.max(0.5, Math.min(5, this.currentZoom));
        this.updateRealImageTransform();
        
        // Visual feedback for zoom
        this.showZoomFeedback();
    }

    showZoomFeedback() {
        const zoomLevel = Math.round(this.currentZoom * 100);
        const feedback = document.createElement('div');
        feedback.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 229, 255, 0.1);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(0, 229, 255, 0.3);
                border-radius: 20px;
                padding: 8px 16px;
                color: #00E5FF;
                font-family: 'Orbitron', monospace;
                font-size: 16px;
                z-index: 1001;
                animation: zoomPulse 0.3s ease-out;
            ">
                🔍 ${zoomLevel}%
            </div>
        `;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 800);
    }

    resetRealImageView() {
        this.currentZoom = 1;
        this.currentX = 0;
        this.currentY = 0;
        this.updateRealImageTransform();
        
        // Show reset feedback
        const feedback = document.createElement('div');
        feedback.innerHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(76, 175, 80, 0.1);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(76, 175, 80, 0.3);
                border-radius: 20px;
                padding: 8px 16px;
                color: #4CAF50;
                font-family: 'Orbitron', monospace;
                font-size: 16px;
                z-index: 1001;
                animation: resetPulse 0.5s ease-out;
            ">
                ⌂ View Reset
            </div>
        `;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 1000);
    }

    updateRealImageTransform() {
        const marsImage = document.getElementById('marsImage');
        if (marsImage) {
            marsImage.style.transform = `scale(${this.currentZoom}) translate(${this.currentX}px, ${this.currentY}px)`;
            marsImage.style.transition = this.isDragging ? 'none' : 'transform 0.3s ease';
            
            // Update minimap viewport
            this.updateMinimapViewport();
        }
    }

    updateMinimapViewport() {
        const viewport = document.querySelector('.minimap-viewport');
        if (viewport) {
            const scale = 1 / this.currentZoom;
            const offsetX = -this.currentX * scale * 0.1;
            const offsetY = -this.currentY * scale * 0.1;
            
            viewport.style.transform = `scale(${scale}) translate(${offsetX}px, ${offsetY}px)`;
        }
    }

    startDrag(e) {
        if (this.currentZoom <= 1) return;
        
        this.isDragging = true;
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        
        this.dragStart = {
            x: clientX - this.currentX,
            y: clientY - this.currentY
        };
        
        document.getElementById('imageViewer').style.cursor = 'grabbing';
        e.preventDefault();
    }

    drag(e) {
        if (!this.isDragging) return;
        
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        
        this.currentX = clientX - this.dragStart.x;
        this.currentY = clientY - this.dragStart.y;
        
        // Constrain dragging to reasonable bounds for real image
        const maxOffset = (this.currentZoom - 1) * 300;
        this.currentX = Math.max(-maxOffset, Math.min(maxOffset, this.currentX));
        this.currentY = Math.max(-maxOffset, Math.min(maxOffset, this.currentY));
        
        this.updateRealImageTransform();
        e.preventDefault();
    }

    endDrag() {
        this.isDragging = false;
        document.getElementById('imageViewer').style.cursor = 'grab';
    }

    // Annotation System for Real Mars Image
    showAnnotationPopup(annotation) {
        const popup = annotation.querySelector('.annotation-popup');
        if (popup) {
            popup.classList.remove('hidden');
            popup.style.opacity = '0';
            popup.style.transform = 'translateX(-50%) scale(0.8)';
            popup.style.transition = 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            
            setTimeout(() => {
                popup.style.opacity = '1';
                popup.style.transform = 'translateX(-50%) scale(1)';
            }, 50);
        }

        // Add pulsing effect to marker
        const marker = annotation.querySelector('.annotation-marker');
        if (marker) {
            marker.style.animation = 'annotationPulse 0.5s ease-in-out';
        }
    }

    hideAnnotationPopup(annotation) {
        const popup = annotation.querySelector('.annotation-popup');
        if (popup) {
            popup.style.opacity = '0';
            popup.style.transform = 'translateX(-50%) scale(0.8)';
            
            setTimeout(() => {
                popup.classList.add('hidden');
            }, 300);
        }
    }

    selectAnnotation(annotation) {
        // Create a spectacular selection effect
        this.createAnnotationSelectionEffect(annotation);
        
        // Show detailed information about this Mars feature
        this.showFeatureDetails(annotation.dataset.id);
    }

    showFeatureDetails(featureId) {
        const features = {
            'geo_001': 'Ancient river channels carved by flowing water billions of years ago',
            'geo_002': 'Layered sedimentary rocks formed in ancient lake environments',
            'geo_003': 'River delta deposits - prime targets for finding signs of ancient life',
            'geo_004': 'Jezero Crater rim - evidence of ancient impact that created the crater',
            'geo_005': 'Boulder field created by impact processes and weathering'
        };
        
        const description = features[featureId] || 'Interesting geological feature';
        
        const detail = document.createElement('div');
        detail.innerHTML = `
            <div style="
                position: fixed;
                bottom: 20px;
                left: 20px;
                max-width: 300px;
                background: rgba(11, 20, 38, 0.95);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(0, 229, 255, 0.3);
                border-radius: 8px;
                padding: 16px;
                color: #ffffff;
                font-size: 14px;
                z-index: 1001;
                animation: slideInLeft 0.5s ease-out;
            ">
                <h4 style="color: #00E5FF; margin-bottom: 8px;">Mars Feature Analysis</h4>
                <p style="margin: 0; line-height: 1.4;">${description}</p>
            </div>
        `;
        
        document.body.appendChild(detail);
        
        setTimeout(() => {
            detail.style.animation = 'slideOutLeft 0.5s ease-in forwards';
            setTimeout(() => detail.remove(), 500);
        }, 5000);
    }

    createAnnotationSelectionEffect(annotation) {
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.top = '50%';
        ripple.style.left = '50%';
        ripple.style.width = '0';
        ripple.style.height = '0';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(0, 229, 255, 0.3)';
        ripple.style.transform = 'translate(-50%, -50%)';
        ripple.style.pointerEvents = 'none';
        ripple.style.zIndex = '5';
        
        annotation.style.position = 'relative';
        annotation.appendChild(ripple);
        
        // Animate the ripple
        ripple.animate([
            { width: '0px', height: '0px', opacity: 0.8 },
            { width: '100px', height: '100px', opacity: 0 }
        ], {
            duration: 600,
            easing: 'ease-out'
        }).onfinish = () => {
            ripple.remove();
        };
    }

    toggleAnnotationMode() {
        const btn = document.getElementById('annotateBtn');
        btn.classList.toggle('active');
        
        if (btn.classList.contains('active')) {
            btn.style.background = 'rgba(0, 229, 255, 0.4)';
            btn.style.boxShadow = '0 0 20px rgba(0, 229, 255, 0.5)';
            
            // Show annotation mode feedback
            const feedback = document.createElement('div');
            feedback.innerHTML = `
                <div style="
                    position: fixed;
                    top: 120px;
                    right: 20px;
                    background: rgba(0, 229, 255, 0.1);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(0, 229, 255, 0.3);
                    border-radius: 8px;
                    padding: 12px;
                    color: #00E5FF;
                    font-size: 12px;
                    z-index: 1001;
                    animation: slideInRight 0.3s ease-out;
                ">
                    ✏️ Annotation Mode Active<br>
                    <span style="opacity: 0.8;">Click on Mars features to explore</span>
                </div>
            `;
            
            document.body.appendChild(feedback);
            
            setTimeout(() => {
                feedback.remove();
            }, 3000);
        } else {
            btn.style.background = '';
            btn.style.boxShadow = '';
        }
    }

    toggleFullscreen() {
        const container = document.querySelector('.image-viewer-container');
        
        if (!document.fullscreenElement) {
            container.requestFullscreen().catch(err => {
                console.log('Fullscreen error:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    // Timeline Controls
    toggleTimelinePlayback() {
        const playBtn = document.getElementById('playBtn');
        this.isPlaying = !this.isPlaying;
        
        if (this.isPlaying) {
            playBtn.textContent = '⏸️';
            this.startTimelineAnimation();
        } else {
            playBtn.textContent = '▶️';
            this.stopTimelineAnimation();
        }
    }

    startTimelineAnimation() {
        if (!this.isPlaying) return;
        
        // Simulate automatic progression through timeline
        const items = document.querySelectorAll('.timeline-item');
        const currentIndex = Array.from(items).findIndex(item => item.classList.contains('active'));
        const nextIndex = (currentIndex + 1) % items.length;
        
        if (nextIndex !== currentIndex) {
            this.selectTimelineItem(items[nextIndex].dataset.sol);
            
            setTimeout(() => {
                this.startTimelineAnimation();
            }, 2000);
        }
    }

    stopTimelineAnimation() {
        // Animation will stop on next iteration due to isPlaying flag
    }

    selectTimelineItem(sol) {
        // Remove active class from all timeline items
        document.querySelectorAll('.timeline-item').forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to selected item
        const selectedItem = document.querySelector(`[data-sol="${sol}"]`);
        if (selectedItem) {
            selectedItem.classList.add('active');
            this.currentSol = parseInt(sol);
            
            // Update progress bar
            this.updateTimelineProgress(selectedItem);
            
            // Trigger image update animation
            this.animateRealImageUpdate();
        }
    }

    updateTimelineProgress(selectedItem) {
        const items = document.querySelectorAll('.timeline-item');
        const selectedIndex = Array.from(items).indexOf(selectedItem);
        const progress = ((selectedIndex + 1) / items.length) * 100;
        
        const progressBar = document.querySelector('.timeline-progress');
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
            progressBar.style.transition = 'width 0.5s ease';
        }
    }

    animateRealImageUpdate() {
        const marsImage = document.getElementById('marsImage');
        marsImage.style.filter = 'brightness(1.2) saturate(1.1) contrast(1.1)';
        marsImage.style.transition = 'filter 0.3s ease';
        
        setTimeout(() => {
            marsImage.style.filter = 'brightness(1) saturate(1) contrast(1)';
        }, 300);
    }

    previousTimelineItem() {
        const items = document.querySelectorAll('.timeline-item');
        const currentIndex = Array.from(items).findIndex(item => item.classList.contains('active'));
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        
        this.selectTimelineItem(items[prevIndex].dataset.sol);
    }

    nextTimelineItem() {
        const items = document.querySelectorAll('.timeline-item');
        const currentIndex = Array.from(items).findIndex(item => item.classList.contains('active'));
        const nextIndex = (currentIndex + 1) % items.length;
        
        this.selectTimelineItem(items[nextIndex].dataset.sol);
    }

    // Search Functionality
    focusSearchInput(input) {
        input.style.background = 'rgba(255, 255, 255, 0.15)';
        input.style.borderColor = '#00E5FF';
        input.style.boxShadow = '0 0 20px rgba(0, 229, 255, 0.3)';
    }

    blurSearchInput(input) {
        input.style.background = 'rgba(255, 255, 255, 0.1)';
        input.style.borderColor = 'rgba(0, 229, 255, 0.3)';
        input.style.boxShadow = '';
    }

    performSearch(query) {
        if (query.length > 2) {
            console.log('Searching Mars features for:', query);
            this.highlightSearchResults(query);
        }
    }

    highlightSearchResults(query) {
        // Simulate search results highlighting on real Mars image
        const annotations = document.querySelectorAll('.annotation');
        annotations.forEach((annotation, index) => {
            setTimeout(() => {
                annotation.style.transform = 'scale(1.3)';
                annotation.querySelector('.annotation-marker').style.boxShadow = '0 0 20px rgba(255, 255, 0, 0.8)';
                setTimeout(() => {
                    annotation.style.transform = 'scale(1)';
                    annotation.querySelector('.annotation-marker').style.boxShadow = '';
                }, 300);
            }, index * 150);
        });
    }

    // Responsive Handlers
    setupResponsiveHandlers() {
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Touch gesture support for mobile
        let touchStartX, touchStartY;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        document.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2) {
                // Handle pinch zoom on real Mars image
                e.preventDefault();
            }
        });
    }

    handleResize() {
        // Update real image viewer dimensions and constraints
        this.updateRealImageTransform();
    }
}

// Additional CSS animations for enhanced experience
const additionalStyles = `
    @keyframes fadeOutSpectacular {
        0% {
            opacity: 1;
            transform: scale(1) rotate(0deg);
        }
        50% {
            opacity: 0.5;
            transform: scale(1.05) rotate(2deg);
        }
        100% {
            opacity: 0;
            transform: scale(0.95) rotate(-2deg);
            pointer-events: none;
        }
    }
    
    @keyframes slideInRight {
        0% {
            opacity: 0;
            transform: translateX(100px);
        }
        100% {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        0% {
            opacity: 1;
            transform: translateX(0);
        }
        100% {
            opacity: 0;
            transform: translateX(100px);
        }
    }
    
    @keyframes bounceInUp {
        0% {
            opacity: 0;
            transform: translateX(-50%) translateY(100px);
        }
        60% {
            opacity: 1;
            transform: translateX(-50%) translateY(-10px);
        }
        100% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
    
    @keyframes fadeOut {
        0% { opacity: 1; }
        100% { opacity: 0; }
    }
    
    @keyframes zoomPulse {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
        50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.1);
        }
        100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
    }
    
    @keyframes resetPulse {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.5);
        }
        50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
        }
        100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
    }
    
    @keyframes slideInLeft {
        0% {
            opacity: 0;
            transform: translateX(-100px);
        }
        100% {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutLeft {
        0% {
            opacity: 1;
            transform: translateX(0);
        }
        100% {
            opacity: 0;
            transform: translateX(-100px);
        }
    }
    
    .control-btn.active {
        background: rgba(0, 229, 255, 0.4) !important;
        box-shadow: 0 0 20px rgba(0, 229, 255, 0.5) !important;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 NASA Image Explorer - Real Mars Surface Integration Active!');
    console.log('✨ Now featuring authentic Perseverance rover photography from Jezero Crater');
    window.nasaExplorer = new NASAImageExplorer();
});

// Export for potential external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NASAImageExplorer;
}