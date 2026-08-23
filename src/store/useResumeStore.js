import { create } from 'zustand';
import { getDefaultResumeData } from '../components/utility/DefaultResumeData';
import { getContrastColor } from '../utils/getContrastColor';
import { mergeSectionData } from '../lib/ai/merge';


const useResumeStore = create((set, get) => ({
  // State
  resumeData: getDefaultResumeData(),
  formClose: false,
  brandColor: '#000', // default brand color in hex
  brandContrast: '#fff', // computed contrast text color for brand backgrounds

  // Basic setters
  setResumeData: (data) => {
    const next = typeof data === "function" ? data(get().resumeData) : data;
    localStorage.setItem('atsresume-data', JSON.stringify(next));
    set({ resumeData: next });
  },

  setFormClose: (value) => set({ formClose: value }),

  // Scroll the (left) form panel to a section when a preview element is clicked.
  // `ids` is an id or ordered list of candidate ids (entry first, section as fallback).
  focusFormSection: (ids) => {
    // Below Tailwind's md breakpoint (768px) the panels stack in a column;
    // tapping a preview element must not scroll the page up to the form panel.
    if (typeof window === "undefined" || window.innerWidth < 768) return;
    const candidates = Array.isArray(ids) ? ids : [ids];
    set({ formClose: false });
    const tryScroll = (retries) => {
      for (const id of candidates) {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          // Brief highlight so the jump is visible; reflow to restart on rapid clicks.
          el.classList.remove("form-focus-flash");
          void el.offsetWidth;
          el.classList.add("form-focus-flash");
          setTimeout(() => el.classList.remove("form-focus-flash"), 1300);
          return;
        }
      }
      if (retries > 0) {
        requestAnimationFrame(() => tryScroll(retries - 1));
      }
    };
    // One frame lets React commit a freshly opened form panel before we look it up.
    requestAnimationFrame(() => tryScroll(10));
  },

  setBrandColor: (color) => {
    localStorage.setItem('atsresume-brand-color', color);
    const contrast = getContrastColor(color);
    set({ brandColor: color, brandContrast: contrast });
  },

  // Complex actions
  handleProfilePicture: (e) => {
    const file = e.target.files[0];
    if (file instanceof Blob) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const updatedData = {
          ...get().resumeData,
          profilePicture: event.target.result
        };
        localStorage.setItem('atsresume-data', JSON.stringify(updatedData));
        set({ resumeData: updatedData });
      };
      reader.readAsDataURL(file);
    }
  },

  handleChange: (e) => {
    const updatedData = {
      ...get().resumeData,
      [e.target.name]: e.target.value
    };
    localStorage.setItem('atsresume-data', JSON.stringify(updatedData));
    set({ resumeData: updatedData });
  },

  // Initialization from localStorage
  initializeFromStorage: () => {
    const stored = localStorage.getItem('atsresume-data');
    if (stored) {
      try {
        set({ resumeData: JSON.parse(stored) });
      } catch (e) {
        console.error('Failed to parse stored resume data', e);
      }
    }
  },

  // Reset to defaults (for language switch or reset button)
  resetResumeData: (locale = 'en') => {
    const defaultData = getDefaultResumeData(locale);
    localStorage.setItem('atsresume-data', JSON.stringify(defaultData));
    set({ resumeData: defaultData });
  },

  // Preview helpers
  handleSummaryChange: (newValue) => {
    const updatedData = { ...get().resumeData, summary: newValue };
    localStorage.setItem('atsresume-data', JSON.stringify(updatedData));
    set({ resumeData: updatedData });
  },

  handleDeepChange: (prop) => (index, fieldName, newValue) => {
    const newProp = [...get().resumeData[prop]];
    newProp[index][fieldName] = newValue;
    const updatedResume = { ...get().resumeData, [prop]: newProp };
    localStorage.setItem('atsresume-data', JSON.stringify(updatedResume));
    set({ resumeData: updatedResume });
  },

  // AI-generated content application
  applyFullResume: (aiData) => {
    const updatedData = { ...get().resumeData, ...aiData };
    localStorage.setItem('atsresume-data', JSON.stringify(updatedData));
    set({ resumeData: updatedData });
  },

  mergeSection: (prop, data, mode = 'append') => {
    const merged = mergeSectionData(prop, get().resumeData[prop], data, mode);
    const updatedData = { ...get().resumeData, [prop]: merged };
    localStorage.setItem('atsresume-data', JSON.stringify(updatedData));
    set({ resumeData: updatedData });
  },
}));

// Initialize brand color from localStorage (separate key to avoid collision)
const storedBrandColor = typeof window !== 'undefined' ? localStorage.getItem('atsresume-brand-color') : null;
if (storedBrandColor) {
  useResumeStore.setState({ brandColor: storedBrandColor, brandContrast: getContrastColor(storedBrandColor) });
}
export default useResumeStore;
