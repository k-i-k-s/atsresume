// Pure prompt-building functions — unit-testable, no side effects.

const ATS_BASE = `You are an expert resume writer following ATS best practices.

Guidelines:
- Use strong action verbs to start every achievement and responsibility
- quantify achievements with numbers, percentages, and timeframes where possible
- Keep language concise and professional
- Avoid jargon and markdown; write plain text
- Focus on results and impact, not just activities
- Use an implied subject without first person (no "I", "me", "my")
- Express dates as ISO 8601 (YYYY-MM-DD); use the 1st of the month when the exact day is unknown`;

const OUTPUT_RULE = 'Return ONLY valid JSON matching the requested schema. No markdown, no explanations, no code fences.';
const STRUCTURE_RULE = 'Field types: work-experience "skills" is ONE comma-separated string (e.g. "React, Node.js"), never an array; "responsibilities" and "keyAchievements" are newline-delimited strings, one item per line.';

function resumeContextBlock(currentResume) {
  if (!currentResume) return '';
  // Compact JSON: keeps context tokens small while staying machine-readable.
  return `\n\nCurrent resume:\n${JSON.stringify(currentResume)}`;
}

export function buildFullResumeSystemPrompt(locale = 'en', currentResume = null) {
  return `${ATS_BASE}\n\n${OUTPUT_RULE}\n${STRUCTURE_RULE}${resumeContextBlock(currentResume)}\nWrite in ${locale}.`;
}

export function buildSectionPrompt(section, locale = 'en', currentResume = null) {
  return `${ATS_BASE}\n\nTarget section: ${section}\n${OUTPUT_RULE}\n${STRUCTURE_RULE}${resumeContextBlock(currentResume)}\nWrite in ${locale}.`;
}

export function buildUserPrompt(prompt, fileTexts = []) {
  const filesContext = fileTexts.length > 0 ? `\n\nAttached context:\n${fileTexts.join('\n---\n')}` : '';
  return `Resume generation request: "${prompt}"${filesContext}\n\nGenerate the resume now.`;
}

export function buildSectionUserPrompt(section, prompt, fileTexts = [], currentResume = null) {
  const filesContext = fileTexts.length > 0 ? `\n\nAttached context:\n${fileTexts.join('\n---\n')}` : '';
  const resumeContext = resumeContextBlock(currentResume);
  return `Update the "${section}" section. Request: "${prompt}"${resumeContext}${filesContext}\n\nGenerate only the ${section} data now.`;
}
