import { describe, it, expect } from 'vitest';
import { mergeSectionData } from './merge';

describe('merge.js', () => {
  describe('string sections (summary)', () => {
    it('AI output replaces existing value', () => {
      expect(mergeSectionData('summary', 'old summary', 'new summary', 'append')).toBe('new summary');
      expect(mergeSectionData('summary', 'old', 'new', 'replace')).toBe('new');
    });
  });

  describe('replace mode', () => {
    it('replaces the whole section regardless of duplicates', () => {
      const existing = [{ company: 'A', position: 'Dev' }];
      const data = [{ company: 'A', position: 'Dev' }, { company: 'B', position: 'PM' }];
      expect(mergeSectionData('workExperience', existing, data, 'replace')).toEqual(data);
    });
  });

  describe('append mode with item lists', () => {
    it('deduplicates workExperience by company+position+startYear', () => {
      const existing = [{ company: 'Acme', position: 'Dev', startYear: '2020-01-01' }];
      const data = [
        { company: 'Acme', position: 'Dev', startYear: '2020-01-01' }, // dup
        { company: 'Acme', position: 'Senior Dev', startYear: '2020-01-01' }, // different role
      ];
      const merged = mergeSectionData('workExperience', existing, data);
      expect(merged).toHaveLength(2);
    });

    it('deduplicates projects by name+link', () => {
      const existing = [{ name: 'Proj', link: 'https://x.dev' }];
      const merged = mergeSectionData('projects', existing, [
        { name: 'proj', link: ' https://x.dev ' }, // case/whitespace-insensitive dedup
      ]);
      expect(merged).toHaveLength(1);
    });

    it('returns AI data unchanged when existing is empty', () => {
      const data = [{ school: 'MIT', degree: 'BS' }];
      expect(mergeSectionData('education', [], data)).toEqual(data);
    });

    it('returns existing when AI data is empty', () => {
      const existing = [{ name: 'Proj' }];
      expect(mergeSectionData('projects', existing, [])).toEqual(existing);
    });
  });

  describe('string lists (languages, certifications)', () => {
    it('deduplicates case-insensitively', () => {
      const existing = ['English', 'French'];
      const merged = mergeSectionData('languages', existing, ['english', 'German']);
      expect(merged).toEqual(['English', 'French', 'German']);
    });

    it('handles empty existing', () => {
      expect(mergeSectionData('certifications', [], ['AWS'])).toEqual(['AWS']);
    });
  });
});
