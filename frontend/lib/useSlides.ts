'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Slide, createDefaultSlide } from './slideTypes';

const API_BASE = 'http://localhost:8000';

interface UseSlidesOptions {
  threadId: string;
  autoSave?: boolean;
  autoSaveDelay?: number;
}

interface UseSlidesReturn {
  slides: Slide[];
  loading: boolean;
  error: string | null;
  activeSlideIndex: number;
  setActiveSlideIndex: (index: number) => void;
  addSlide: (slide?: Partial<Slide>) => Promise<Slide | null>;
  updateSlide: (slideId: string, updates: Partial<Slide>) => Promise<void>;
  deleteSlide: (slideId: string) => Promise<void>;
  duplicateSlide: (slideId: string) => Promise<Slide | null>;
  reorderSlides: (fromIndex: number, toIndex: number) => Promise<void>;
  refreshSlides: () => Promise<void>;
  saveAllSlides: () => Promise<void>;
}

export function useSlides({
  threadId,
  autoSave = true,
  autoSaveDelay = 1000,
}: UseSlidesOptions): UseSlidesReturn {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  
  // Track pending saves for debouncing
  const pendingSaves = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const slidesRef = useRef<Slide[]>(slides);
  
  // Keep ref in sync
  useEffect(() => {
    slidesRef.current = slides;
  }, [slides]);

  // Fetch slides from API
  const fetchSlides = useCallback(async () => {
    if (!threadId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE}/api/threads/${threadId}/slides`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Slides API error:', response.status, errorData);
        throw new Error(errorData.message || `Failed to fetch slides (${response.status})`);
      }
      
      const data = await response.json();
      
      if (data.slides && data.slides.length > 0) {
        // Map API response to frontend format
        const mappedSlides: Slide[] = data.slides.map((s: any) => ({
          id: s.id,
          threadId: s.thread_id,
          title: s.title,
          aspectRatio: s.aspect_ratio,
          mode: s.mode,
          width: s.width,
          height: s.height,
          grid: s.grid,
          elements: s.elements,
          filters: s.filters,
          theme: s.theme,
          position: s.position,
          createdAt: s.created_at,
          updatedAt: s.updated_at,
        }));
        setSlides(mappedSlides);
      } else {
        // Create default slide if none exist
        const defaultSlide = createDefaultSlide(threadId);
        defaultSlide.title = 'Slide 1';
        setSlides([defaultSlide]);
        
        // Save the default slide to backend
        await createSlideOnServer(defaultSlide);
      }
    } catch (err) {
      console.error('Error fetching slides:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch slides');
      
      // Create default slide on error
      const defaultSlide = createDefaultSlide(threadId);
      defaultSlide.title = 'Slide 1';
      setSlides([defaultSlide]);
    } finally {
      setLoading(false);
    }
  }, [threadId]);

  // Create slide on server
  const createSlideOnServer = async (slide: Slide): Promise<Slide | null> => {
    try {
      const response = await fetch(`${API_BASE}/api/threads/${slide.threadId}/slides`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: slide.title,
          aspect_ratio: slide.aspectRatio,
          mode: slide.mode,
          grid: slide.grid,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create slide');
      }
      
      const data = await response.json();
      return {
        ...slide,
        id: data.slide.id,
      };
    } catch (err) {
      console.error('Error creating slide:', err);
      return null;
    }
  };

  // Update slide on server (debounced)
  const updateSlideOnServer = useCallback(async (slideId: string, updates: Partial<Slide>) => {
    try {
      const response = await fetch(`${API_BASE}/api/slides/${slideId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: updates.title,
          elements: updates.elements,
          filters: updates.filters,
          theme: updates.theme,
          grid: updates.grid,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update slide');
      }
    } catch (err) {
      console.error('Error updating slide:', err);
      setError(err instanceof Error ? err.message : 'Failed to save slide');
    }
  }, []);

  // Delete slide on server
  const deleteSlideOnServer = async (slideId: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/api/slides/${slideId}`, {
        method: 'DELETE',
      });
      
      return response.ok;
    } catch (err) {
      console.error('Error deleting slide:', err);
      return false;
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchSlides();
  }, [fetchSlides]);

  // Add a new slide
  const addSlide = useCallback(async (slideData?: Partial<Slide>): Promise<Slide | null> => {
    const newSlide = createDefaultSlide(threadId);
    newSlide.title = `Slide ${slides.length + 1}`;
    newSlide.position = slides.length;
    
    if (slideData) {
      Object.assign(newSlide, slideData);
    }
    
    // Optimistically add to state
    setSlides(prev => [...prev, newSlide]);
    setActiveSlideIndex(slides.length);
    
    // Create on server
    const createdSlide = await createSlideOnServer(newSlide);
    
    if (createdSlide) {
      // Update with server-assigned ID
      setSlides(prev => prev.map(s => s.id === newSlide.id ? createdSlide : s));
      return createdSlide;
    }
    
    return newSlide;
  }, [threadId, slides.length]);

  // Update a slide
  const updateSlide = useCallback(async (slideId: string, updates: Partial<Slide>) => {
    // Update local state immediately
    setSlides(prev => prev.map(s => {
      if (s.id === slideId) {
        return { ...s, ...updates, updatedAt: new Date().toISOString() };
      }
      return s;
    }));
    
    // Debounce server update
    if (autoSave) {
      const existingTimeout = pendingSaves.current.get(slideId);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
      }
      
      const timeout = setTimeout(() => {
        const currentSlide = slidesRef.current.find(s => s.id === slideId);
        if (currentSlide) {
          updateSlideOnServer(slideId, currentSlide);
        }
        pendingSaves.current.delete(slideId);
      }, autoSaveDelay);
      
      pendingSaves.current.set(slideId, timeout);
    }
  }, [autoSave, autoSaveDelay, updateSlideOnServer]);

  // Delete a slide
  const deleteSlide = useCallback(async (slideId: string) => {
    const slideIndex = slides.findIndex(s => s.id === slideId);
    if (slideIndex === -1 || slides.length <= 1) return;
    
    // Optimistically remove from state
    setSlides(prev => prev.filter(s => s.id !== slideId));
    
    // Adjust active index
    if (activeSlideIndex >= slideIndex && activeSlideIndex > 0) {
      setActiveSlideIndex(activeSlideIndex - 1);
    }
    
    // Delete on server
    await deleteSlideOnServer(slideId);
  }, [slides, activeSlideIndex]);

  // Duplicate a slide
  const duplicateSlide = useCallback(async (slideId: string): Promise<Slide | null> => {
    const slideToDuplicate = slides.find(s => s.id === slideId);
    if (!slideToDuplicate) return null;
    
    const duplicated: Slide = {
      ...slideToDuplicate,
      id: `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: `${slideToDuplicate.title} (Copy)`,
      position: slides.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      elements: slideToDuplicate.elements.map(el => ({
        ...el,
        id: `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      })),
    };
    
    // Add to state
    const slideIndex = slides.findIndex(s => s.id === slideId);
    setSlides(prev => {
      const newSlides = [...prev];
      newSlides.splice(slideIndex + 1, 0, duplicated);
      return newSlides;
    });
    setActiveSlideIndex(slideIndex + 1);
    
    // Create on server
    const created = await createSlideOnServer(duplicated);
    
    if (created) {
      // Update elements on server
      await updateSlideOnServer(created.id, { elements: duplicated.elements });
      return created;
    }
    
    return duplicated;
  }, [slides, updateSlideOnServer]);

  // Reorder slides
  const reorderSlides = useCallback(async (fromIndex: number, toIndex: number) => {
    setSlides(prev => {
      const newSlides = [...prev];
      const [removed] = newSlides.splice(fromIndex, 1);
      newSlides.splice(toIndex, 0, removed);
      
      // Update positions
      return newSlides.map((s, i) => ({ ...s, position: i }));
    });
    
    // Update active index if needed
    if (activeSlideIndex === fromIndex) {
      setActiveSlideIndex(toIndex);
    } else if (fromIndex < activeSlideIndex && toIndex >= activeSlideIndex) {
      setActiveSlideIndex(activeSlideIndex - 1);
    } else if (fromIndex > activeSlideIndex && toIndex <= activeSlideIndex) {
      setActiveSlideIndex(activeSlideIndex + 1);
    }
    
    // TODO: Update positions on server (batch update)
  }, [activeSlideIndex]);

  // Refresh slides from server
  const refreshSlides = useCallback(async () => {
    await fetchSlides();
  }, [fetchSlides]);

  // Save all pending changes
  const saveAllSlides = useCallback(async () => {
    // Clear all pending timeouts and save immediately
    for (const [slideId, timeout] of pendingSaves.current) {
      clearTimeout(timeout);
      const slide = slidesRef.current.find(s => s.id === slideId);
      if (slide) {
        await updateSlideOnServer(slideId, slide);
      }
    }
    pendingSaves.current.clear();
  }, [updateSlideOnServer]);

  // Cleanup pending saves on unmount
  useEffect(() => {
    return () => {
      for (const timeout of pendingSaves.current.values()) {
        clearTimeout(timeout);
      }
    };
  }, []);

  return {
    slides,
    loading,
    error,
    activeSlideIndex,
    setActiveSlideIndex,
    addSlide,
    updateSlide,
    deleteSlide,
    duplicateSlide,
    reorderSlides,
    refreshSlides,
    saveAllSlides,
  };
}
