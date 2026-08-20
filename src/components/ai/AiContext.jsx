'use client';

import React, { createContext, useContext } from 'react';

const AiContext = createContext({ 
  scrollToAiPanel: () => {},
  onSelectTarget: () => {}
});

export const AiProvider = AiContext.Provider;
export const useAiContext = () => useContext(AiContext);
