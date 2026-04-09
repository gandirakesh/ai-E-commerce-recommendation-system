// src/hooks/useMakeup.js
import { useState, useRef, useEffect } from 'react';
 
export const useMakeup = () => {
  const [lipColor, setLipColor] = useState('#e8003d');
  const [lipOpacity, setLipOpacity] = useState(0.45);
  const [makeupEnabled, setMakeupEnabled] = useState(true);
 
  // Refs always hold the latest value — readable inside callbacks without stale closures
  const lipColorRef = useRef(lipColor);
  const lipOpacityRef = useRef(lipOpacity);
  const makeupEnabledRef = useRef(makeupEnabled);
 
  useEffect(() => { lipColorRef.current = lipColor; }, [lipColor]);
  useEffect(() => { lipOpacityRef.current = lipOpacity; }, [lipOpacity]);
  useEffect(() => { makeupEnabledRef.current = makeupEnabled; }, [makeupEnabled]);
 
  return {
    lipColor, setLipColor, lipColorRef,
    lipOpacity, setLipOpacity, lipOpacityRef,
    makeupEnabled, setMakeupEnabled, makeupEnabledRef,
  };
};
 