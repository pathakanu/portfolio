import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { person, final } from '../data/content';

/** True when the CV PDF has been added to /public. Until then the site shows a visible TODO. */
export const hasCvPdf = existsSync(join(process.cwd(), 'public', person.cvPdf.replace(/^\//, '')));

export const repoTestsUrl = person.repoUrl ? `${person.repoUrl}${person.testsPath}` : '';

export const mailto = `mailto:${person.email}`;
export const tel = `tel:${person.phone.replace(/[^\d+]/g, '')}`;
export const bugMailto = `mailto:${person.email}?subject=${encodeURIComponent(final.bugSubject)}`;
