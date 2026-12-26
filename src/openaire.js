// OpenAIRE Graph API V3 (stable, parameter-based): https://graph.openaire.eu/docs/apis/graph-api/
const BASE = 'https://api.openaire.eu/graph/v3/';
const quoted = (value) => value && `"${value.replaceAll('"', '')}"`;
const short = (text, max = 700) => (text && text.length > max ? `${text.slice(0, max)}…` : text ?? null);

export async function get(path, params) {
  const url = new URL(path, BASE);
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') url.searchParams.set(key, value);
  const response = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(45_000) });
  if (response.status === 429) throw new Error('OpenAIRE hourly limit reached (60 requests an hour without an account). Try again later.');
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`OpenAIRE returned HTTP ${response.status}: ${body?.message ?? response.statusText}`);
  return body;
}

export const researchParams = (a) => ({
  search: a.query,
  pid: quoted(a.doi?.trim().replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '')),
  authorFullName: quoted(a.author),
  relProjectCode: quoted(a.project_code),
  relOrganization: quoted(a.organization),
  type: a.type === 'any' ? undefined : a.type,
  fromPublicationYear: a.from_year,
  toPublicationYear: a.to_year,
  accessRightLabel: a.open_access_only ? '"Open Access"' : undefined,
  isPeerReviewed: a.peer_reviewed_only || undefined,
  sortBy: { relevance: undefined, newest: 'publicationDate DESC', most_cited: 'citationCount DESC' }[a.sort],
  page: a.page, pageSize: a.limit,
});

export const projectParams = (a) => ({
  search: a.query,
  code: quoted(a.code),
  fundingShortName: quoted(a.funder),
  relOrganizationCountryCode: quoted(a.partner_country?.toUpperCase()),
  relOrganizationName: quoted(a.organization),
  projectStatus: a.status, fromStartYear: a.from_start_year,
  page: a.page, pageSize: a.limit,
});

export const cleanProduct = (r) => ({
  title: r.mainTitle,
  authors: (r.authors ?? []).map((x) => x.fullName),
  date: r.publicationDate, type: r.type,
  journal: r.container?.name ?? null, publisher: r.publisher,
  doi: r.pids?.find((p) => p.scheme === 'doi')?.value ?? null,
  access: r.bestAccessRight?.label ?? null,
  citations: r.indicators?.citationImpact?.citationCount ?? null,
  links: [...new Set((r.instances ?? []).flatMap((i) => i.urls ?? []))].slice(0, 4),
  funded_by: (r.projects ?? []).map((p) => [p.funder?.shortName ?? p.funder, p.code, p.acronym].filter((x) => typeof x === 'string').join(' ')).slice(0, 5),
  abstract: short(r.descriptions?.[0]?.replace(/<[^>]+>/g, ' ').trim()),
});

// OpenAIRE reports an unknown amount as 0, so 0 becomes null.
export const cleanProject = (r) => ({
  title: r.title, acronym: r.acronym, code: r.code, start: r.startDate, end: r.endDate, call: r.callIdentifier,
  funders: (r.fundings ?? []).map((f) => f.name ?? f.shortName),
  budget: r.granted ? { currency: r.granted.currency, total_cost: r.granted.totalCost || null, funded_amount: r.granted.fundedAmount || null } : null, website: r.websiteUrl, summary: short(r.summary),
});

export const reply = (data, clean) => ({
  total_found: data.header?.numFound ?? 0, page: data.header?.page, source: 'OpenAIRE Graph (CC-BY)', results: (data.results ?? []).map(clean),
});
