import { describe, it, expect } from 'vitest';
import { fullResumeSchema, fullResumeAiSchema, sectionSchemas, validateSectionOutput, normalizeAiResume, normalizeAiSection } from './schemas';

describe('schemas.js', () => {
  describe('fullResumeSchema', () => {
    const validResume = {
      name: 'John Doe',
      position: 'Software Engineer',
      contactInformation: '+1-555-0100',
      email: 'john@example.com',
      address: 'San Francisco, CA',
      socialMedia: [{ socialMedia: 'GitHub', link: 'github.com/john' }],
      summary: 'Experienced developer.',
      education: [{ school: 'MIT', degree: 'BS CS', startYear: '2015-09-01', endYear: '2019-06-30' }],
      workExperience: [{ company: 'Acme', position: 'Developer', startYear: '2020-01-01', endYear: '2023-12-31' }],
      projects: [],
      skills: [{ title: 'Technical', skills: ['JavaScript'] }],
      languages: ['English'],
      certifications: [],
    };

    it('validates a complete resume object', () => {
      expect(() => fullResumeSchema.parse(validResume)).not.toThrow();
    });

    it('rejects invalid email', () => {
      expect(() => fullResumeSchema.parse({ ...validResume, email: 'not-an-email' })).toThrow();
    });

    it('excludes profilePicture from schema output', () => {
      const parsed = fullResumeSchema.parse({ ...validResume, profilePicture: 'data:image/png;base64,...' });
      expect(parsed.profilePicture).toBeUndefined();
      expect(parsed.name).toBe('John Doe');
    });
  });

  describe('sectionSchemas', () => {
    it('has schemas for all section types', () => {
      expect(sectionSchemas.workExperience).toBeDefined();
      expect(sectionSchemas.projects).toBeDefined();
      expect(sectionSchemas.education).toBeDefined();
      expect(sectionSchemas.socialMedia).toBeDefined();
      expect(sectionSchemas.skills).toBeDefined();
      expect(sectionSchemas.languages).toBeDefined();
      expect(sectionSchemas.certifications).toBeDefined();
      expect(sectionSchemas.summary).toBeDefined();
    });

    it('validates workExperience items', () => {
      const validWork = { company: 'Acme', position: 'Developer' };
      expect(() => sectionSchemas.workExperience.parse([validWork])).not.toThrow();
    });

    it('validates summary as string', () => {
      expect(() => sectionSchemas.summary.parse('A brief summary.')).not.toThrow();
    });
  });

  describe('validateSectionOutput', () => {
    it('validates workExperience output', () => {
      const output = [{ company: 'Acme', position: 'Developer' }];
      expect(() => validateSectionOutput(output, 'workExperience')).not.toThrow();
    });

    it('throws for unknown section', () => {
      expect(() => validateSectionOutput([], 'unknownSection')).toThrow('Unknown section: unknownSection');
    });
  });
  describe('AI-output normalization', () => {
    // Mirrors a real llama.cpp response: work-experience "skills" and the
    // multiline text fields arrive as arrays, not the app's delimited strings.
    const rawModelOutput = {
      name: 'MARCUS HALL',
      position: 'Capitaine de Station Internationale',
      contactInformation: '+1-555-0100',
      email: 'beddylea@gmail.com',
      address: 'San Francisco, CA',
      socialMedia: [{ socialMedia: 'LinkedIn', link: 'linkedin.com/in/x' }],
      summary: 'Summary text.',
      education: [{ school: 'NYU', degree: 'Licence', startYear: '2009-08-20', endYear: '2013-07-01' }],
      workExperience: [
        {
          company: 'Centre Spatial International',
          position: 'Capitaine',
          description: ['A space station.'],
          keyAchievements: ['Led a team of 45.', '99.2% safety compliance.'],
          responsibilities: ['Supervised operations.', 'Coordinated teams.'],
          skills: ['Gestion opérationnelle', 'Sécurité des opérations', 'Leadership international'],
          startYear: '2021-03-01',
          endYear: '2025-06-30',
        },
      ],
      projects: [],
      skills: [{ title: 'Techniques', skills: ['Gestion opérationnelle'] }],
      languages: ['Français'],
      certifications: ['Certificat'],
    };

    it('lenient gate accepts array-valued text fields', () => {
      expect(() => fullResumeAiSchema.parse(rawModelOutput)).not.toThrow();
    });

    it('strict schema rejects the raw array (the original bug)', () => {
      expect(() => fullResumeSchema.parse(rawModelOutput)).toThrow();
    });

    it('normalizeAiResume coerces to the app string shapes', () => {
      const item = normalizeAiResume(rawModelOutput).workExperience[0];
      expect(item.skills).toBe('Gestion opérationnelle, Sécurité des opérations, Leadership international');
      expect(item.keyAchievements).toBe('Led a team of 45.\n99.2% safety compliance.');
      expect(item.responsibilities).toBe('Supervised operations.\nCoordinated teams.');
      expect(item.description).toBe('A space station.');
    });

    it('normalized output passes the strict schema', () => {
      expect(() => fullResumeSchema.parse(normalizeAiResume(rawModelOutput))).not.toThrow();
    });

    it('normalizeAiSection coerces a workExperience section payload', () => {
      const data = normalizeAiSection('workExperience', rawModelOutput.workExperience);
      expect(data[0].skills).toBe('Gestion opérationnelle, Sécurité des opérations, Leadership international');
    });

    it('leaves already-string fields untouched', () => {
      const out = normalizeAiResume({ ...rawModelOutput, workExperience: [{ company: 'Acme', position: 'Dev', skills: 'React, Node.js' }] });
      expect(out.workExperience[0].skills).toBe('React, Node.js');
    });
  });
});
