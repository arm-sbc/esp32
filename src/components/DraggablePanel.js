import React, { useState, useRef, useEffect } from 'react';
import './DraggablePanel.css';

const DraggablePanel = ({ title, children, onClose, defaultPosition = { x: 50, y: 50 } }) => {
  const [position, setPosition] = useState(defaultPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const panelRef = useRef(null);

  // Auto-fit to viewport on mount and resize
  useEffect(() => {
    const fitToViewport = () => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Calculate optimal panel size
      const panelWidth = Math.min(viewportWidth * 0.5, 600); // 50% of viewport, max 600px
      const panelHeight = Math.min(viewportHeight * 0.6, 500); // 60% of viewport, max 500px
      
      // Center the panel
      const x = (viewportWidth - panelWidth) / 2;
      const y = (viewportHeight - panelHeight) / 2;

      setPosition({
        x: Math.max(10, x),
        y: Math.max(10, y)
      });
    };

    // Initial fit
    setTimeout(fitToViewport, 100);
    
    // Handle resize
    const handleResize = () => {
      fitToViewport();
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;

    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;

    // Keep panel within viewport with margin
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const panelWidth = panelRef.current?.offsetWidth || 400;
    const panelHeight = panelRef.current?.offsetHeight || 300;
    const margin = 20;

    const maxX = viewportWidth - panelWidth - margin;
    const maxY = viewportHeight - panelHeight - margin;

    setPosition({
      x: Math.max(margin, Math.min(newX, maxX)),
      y: Math.max(margin, Math.min(newY, maxY))
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart, position]);

  return (
    <div
      ref={panelRef}
      className="draggable-panel"
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
    >
      <div 
        className="panel-header"
        onMouseDown={handleMouseDown}
        style={{ cursor: 'grab' }}
      >
        <h4>{title}</h4>
        {onClose && (
          <button className="panel-close" onClick={onClose}>
            ×
          </button>
        )}
      </div>
      <div className="panel-content">
        {children}
      </div>
    </div>
  );
};

export default DraggablePanel;
