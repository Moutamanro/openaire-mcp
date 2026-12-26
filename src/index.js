import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { cleanProduct, cleanProject, get, projectParams, reply, researchParams } from './openaire.js';

const server = new McpServer({ name: 'openaire', version: '1.0.2' });
const paging = { limit: z.number().int().min(1).max(50).default(10), page: z.number().int().min(1).default(1) };
const readOnly = { readOnlyHint: true, openWorldHint: true };
const need = (args, fields) => { if (!fields.some((f) => args[f])) throw new Error(`Give at least one of: ${fields.join(', ')}.`); };
const run = (fn) => async (args) => {
  try { return { content: [{ type: 'text', text: JSON.stringify(await fn(args), null, 1) }] }; }
  catch (error) { return { isError: true, content: [{ type: 'text', text: error.message }] }; }
};

server.registerTool('search_research', {
  description: 'Search OpenAIRE for publications, datasets and software by topic, DOI, author, organisation or grant number. No key needed; limit 60 requests an hour.',
  annotations: readOnly,
  inputSchema: {
    query: z.string().optional().describe('Topic words; AND, OR, NOT in capitals are supported'),
    doi: z.string().optional(), author: z.string().optional().describe('Full name'), organization: z.string().optional(),
    project_code: z.string().optional().describe('Grant agreement number, e.g. 101207802'),
    type: z.enum(['publication', 'dataset', 'software', 'other', 'any']).default('any'),
    from_year: z.number().int().optional(), to_year: z.number().int().optional(),
    open_access_only: z.boolean().default(false), peer_reviewed_only: z.boolean().default(false),
    sort: z.enum(['relevance', 'newest', 'most_cited']).default('relevance'), ...paging,
  },
}, run(async (a) => { need(a, ['query', 'doi', 'author', 'organization', 'project_code']); return reply(await get('research-products', researchParams(a)), cleanProduct); }));

server.registerTool('search_projects', {
  description: 'Search funded research projects in OpenAIRE (Horizon Europe, H2020, national funders) by topic, grant number, funder or partner country.',
  annotations: readOnly,
  inputSchema: {
    query: z.string().optional(), code: z.string().optional().describe('Grant agreement number'),
    funder: z.string().optional().describe('Funder short name, e.g. EC for the European Commission'),
    partner_country: z.string().length(2).optional().describe('Two-letter country code of a partner, e.g. RO'),
    organization: z.string().optional(), status: z.enum(['ongoing', 'completed', 'planned']).optional(),
    from_start_year: z.number().int().optional(), ...paging,
  },
}, run(async (a) => { need(a, ['query', 'code', 'funder', 'partner_country', 'organization']); return reply(await get('projects', projectParams(a)), cleanProject); }));

server.connect(new StdioServerTransport()).catch((error) => { console.error(error); process.exit(1); });
