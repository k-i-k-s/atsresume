import { z } from 'zod';

// Item schemas matching store shape exactly
export const workExperienceSchema = z.object({
  company: z.string(),
  position: z.string(),
  description: z.string().optional(),
  // Store/UI use plain multiline or comma-separated strings (textarea inputs)
  keyAchievements: z.string().optional(),
  responsibilities: z.string().optional(),
  skills: z.string().optional(),
  startYear: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endYear: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  hideDate: z.boolean().optional(),
});

export const projectSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  technologies: z.array(z.string()).optional(),
  link: z.string().optional(),
});

export const educationSchema = z.object({
  school: z.string(),
  degree: z.string(),
  startYear: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endYear: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const socialMediaSchema = z.object({
  socialMedia: z.string(),
  link: z.string(),
});

// Per-section output schemas keyed by store prop
export const sectionSchemas = {
  workExperience: z.array(workExperienceSchema),
  projects: z.array(projectSchema),
  education: z.array(educationSchema),
  socialMedia: z.array(socialMediaSchema),
  skills: z.array(z.object({ title: z.string(), skills: z.array(z.string()) })),
  languages: z.array(z.string()),
  certifications: z.array(z.string()),
  summary: z.string(),
};

// Full resume schema — mirrors store shape, excludes profilePicture
export const fullResumeSchema = z.object({
  name: z.string(),
  position: z.string(),
  contactInformation: z.string(),
  email: z.string().email(),
  address: z.string(),
  socialMedia: z.array(socialMediaSchema),
  summary: z.string(),
  education: z.array(educationSchema),
  workExperience: z.array(workExperienceSchema),
  projects: z.array(projectSchema),
  skills: z.array(z.object({ title: z.string(), skills: z.array(z.string()) })),
  languages: z.array(z.string()),
  certifications: z.array(z.string()),
});
// --- AI-output tolerance + normalization -----------------------------------
// Providers without structured output (llama.cpp, some Ollama models) emit
// unconstrained JSON and frequently return an ARRAY where the app stores a
// delimited STRING (work-experience "skills" is stored as "React, Node.js").
// The lenient "*AiSchema" gate below lets generateObject's internal validation
// pass on such output; normalize*() then coerces it to the canonical string
// shape that fullResumeSchema/sectionSchemas (and the store/UI) expect.
const tolerantText = z.union([z.string(), z.array(z.string())]).optional();

function coerceListString(value, separator) {
  if (!Array.isArray(value)) return value;
  return value.map((x) => String(x)).join(separator);
}

// One work-experience item: skills -> comma string, the rest -> newline strings.
export function normalizeWorkExperienceItem(item) {
  if (!item || typeof item !== 'object') return item;
  const out = { ...item };
  for (const key of ['description', 'keyAchievements', 'responsibilities']) {
    out[key] = coerceListString(out[key], '\n');
  }
  out.skills = coerceListString(out.skills, ', ');
  return out;
}

// One project item: description may arrive as an array of strings.
export function normalizeProjectItem(item) {
  if (!item || typeof item !== 'object') return item;
  const out = { ...item };
  out.description = coerceListString(out.description, '\n');
  return out;
}

// Coerce a raw full-resume object to the app's canonical string shapes.
export function normalizeAiResume(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = { ...obj };
  if (Array.isArray(out.workExperience)) {
    out.workExperience = out.workExperience.map(normalizeWorkExperienceItem);
  }
  if (Array.isArray(out.projects)) {
    out.projects = out.projects.map(normalizeProjectItem);
  }
  return out;
}

// Coerce a raw section payload to the app's canonical string shapes.
export function normalizeAiSection(section, data) {
  if (section === 'workExperience' && Array.isArray(data)) {
    return data.map(normalizeWorkExperienceItem);
  }
  if (section === 'projects' && Array.isArray(data)) {
    return data.map(normalizeProjectItem);
  }
  return data;
}

// Lenient AI-gate schemas: identical to the strict store-contract schemas, but
// every free-text field a model tends to emit as an array is widened to
// z.union([string, array]). Used only for generateObject's internal validation.
export const workExperienceAiSchema = z.object({
  company: z.string(),
  position: z.string(),
  description: tolerantText,
  keyAchievements: tolerantText,
  responsibilities: tolerantText,
  skills: tolerantText,
  startYear: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endYear: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  hideDate: z.unknown().optional(),
});

export const projectAiSchema = z.object({
  name: z.string(),
  description: tolerantText,
  technologies: z.array(z.string()).optional(),
  link: z.string().optional(),
});

export const sectionSchemasAi = {
  ...sectionSchemas,
  workExperience: z.array(workExperienceAiSchema),
  projects: z.array(projectAiSchema),
};

export const fullResumeAiSchema = z.object({
  name: z.string(),
  position: z.string(),
  contactInformation: z.string(),
  email: z.string().email(),
  address: z.string(),
  socialMedia: z.array(socialMediaSchema),
  summary: z.string(),
  education: z.array(educationSchema),
  workExperience: z.array(workExperienceAiSchema),
  projects: z.array(projectAiSchema),
  skills: z.array(z.object({ title: z.string(), skills: z.array(z.string()) })),
  languages: z.array(z.string()),
  certifications: z.array(z.string()),
});

// Validate AI output against the appropriate schema
export function validateSectionOutput(output, section) {
  const schema = sectionSchemas[section];
  if (!schema) throw new Error(`Unknown section: ${section}`);
  return schema.parse(output);
}
