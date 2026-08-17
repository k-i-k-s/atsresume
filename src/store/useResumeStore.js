import { create } from 'zustand';
import { getDefaultResumeData } from '../components/utility/DefaultResumeData';
import { getContrastColor } from '../utils/getContrastColor';


const useResumeStore = create((set, get) => ({
  // State
  resumeData: getDefaultResumeData(),
  formClose: false,
  brandColor: '#000', // default brand color in hex
  brandContrast: '#fff', // computed contrast text color for brand backgrounds

  // Basic setters
  setResumeData: (data) => {
    localStorage.setItem('atsresume-data', JSON.stringify(data));
    set({ resumeData: data });
  },

  setFormClose: (value) => set({ formClose: value }),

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
        const resumeData = JSON.parse(stored)
        set({ resumeData });
        console.log(resumeData)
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
}));

// Initialize brand color from localStorage (separate key to avoid collision)
const storedBrandColor = typeof window !== 'undefined' ? localStorage.getItem('atsresume-brand-color') : null;
if (storedBrandColor) {
  useResumeStore.setState({ brandColor: storedBrandColor, brandContrast: getContrastColor(storedBrandColor) });
}
export default useResumeStore;
