import { describe, it, expect } from 'vitest';
import { buildFullResumeSystemPrompt, buildSectionPrompt, buildUserPrompt, buildSectionUserPrompt } from './prompts';

describe('prompts.js', () => {
  describe('buildFullResumeSystemPrompt', () => {
    it('returns a system prompt with ATS guidelines', () => {
      const prompt = buildFullResumeSystemPrompt('en');
      expect(prompt).toContain('ATS best practices');
      expect(prompt).toContain('action verbs');
      expect(prompt).toContain('quantify achievements');
    });

    it('includes locale in the prompt', () => {
      const prompt = buildFullResumeSystemPrompt('fr');
      expect(prompt).toContain('Write in fr');
    });
  });

  describe('buildSectionPrompt', () => {
    it('returns a section-specific system prompt', () => {
      const prompt = buildSectionPrompt('workExperience', 'en');
      expect(prompt).toContain('Target section: workExperience');
    });

    it('includes current resume as context when provided', () => {
      const currentResume = { name: 'Test', workExperience: [] };
      const prompt = buildSectionPrompt('workExperience', 'en', currentResume);
      expect(prompt).toContain(JSON.stringify(currentResume));
    });
  });

  describe('buildUserPrompt', () => {
    it('includes the user prompt', () => {
      const prompt = buildUserPrompt('Create a software engineer resume');
      expect(prompt).toContain('Create a software engineer resume');
    });

    it('includes file text context when provided', () => {
      const prompt = buildUserPrompt('Create a resume', ['Some file content']);
      expect(prompt).toContain('Some file content');
    });
  });

  describe('buildSectionUserPrompt', () => {
    it('includes section-specific request', () => {
      const prompt = buildSectionUserPrompt('summary', 'Write a professional summary', [], null);
      expect(prompt).toContain('Update the "summary" section');
    });

    it('includes current resume context when provided', () => {
      const currentResume = { summary: 'Current summary' };
      const prompt = buildSectionUserPrompt('summary', 'Improve summary', [], currentResume);
      expect(prompt).toContain(JSON.stringify(currentResume));
    });
  });
});
