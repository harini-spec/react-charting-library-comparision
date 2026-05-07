import { useState, useEffect, useRef } from 'react';

/**
 * A React hook to measure render time of components with reliable reporting
 * @param {function} onRender - Callback function to report render time
 * @returns {object} - Refs and state for timing measurement
 */
const useRenderTime = (onRender) => {
  const startTimeRef = useRef(null);
  const [renderTime, setRenderTime] = useState(0);
  const hasRenderedRef = useRef(false);
  const frameRef = useRef(null);
  const updateCountRef = useRef(0);
  const throttleRef = useRef(false);
  
  useEffect(() => {
    // For initial mount, just mark as rendered but don't measure
    if (!hasRenderedRef.current) {
      hasRenderedRef.current = true;
      startTimeRef.current = performance.now();
      return;
    }
    
    // Skip some measurements to prevent flickering (only measure every 5 renders)
    updateCountRef.current += 1;
    if (updateCountRef.current % 5 !== 0) {
      return;
    }
    
    // Avoid render loops with throttling
    if (throttleRef.current) {
      return;
    }
    
    throttleRef.current = true;
    
    // Start timing for subsequent renders
    startTimeRef.current = performance.now();
    
    // Clean up any existing animation frame
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
    }
    
    // Schedule measurement at the end of this render cycle
    frameRef.current = requestAnimationFrame(() => {
      const endTime = performance.now();
      const duration = endTime - startTimeRef.current;
      
      // Avoid triggering re-renders with state updates unless value changed significantly
      if (Math.abs(duration - renderTime) > 1) {
        setRenderTime(duration);
      }
      
      // Report the render time to the parent component
      if (onRender && typeof onRender === 'function') {
        onRender(duration);
      }
      
      // Reset throttle after a delay
      setTimeout(() => {
        throttleRef.current = false;
      }, 500);
    });
    
    // Clean up
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [onRender, renderTime]);
  
  return { renderTime };
};

export default useRenderTime;