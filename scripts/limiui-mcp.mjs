import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { openCatalog, projectCatalog } from '../skills/limiui/scripts/catalog.mjs';

const { values: { project, help } } = parseArgs({
  options: { project: { type: 'string' }, help: { type: 'boolean' } },
});
if (help) {
  console.log('node scripts/limiui-mcp.mjs [--project /path/to/app]\nWithout --project, run npm run build first in the LimiUI checkout.');
  process.exit(0);
}

// Only the process owner chooses the catalog. Tool arguments cannot set a path.
const catalog = project
  ? projectCatalog(project)
  : openCatalog(fileURLToPath(new URL('../build/ui/package/', import.meta.url)));
const server = new McpServer({ name: 'limiui', version: catalog.version });
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
function tool(name, description, inputSchema, lookup) {
  server.registerTool(name, { description, inputSchema, annotations }, args => {
    try {
      const data = lookup(args);
      const text = data.code ?? JSON.stringify(data, null, 2);
      return { content: [{ type: 'text', text }], structuredContent: data };
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: error.message }] };
    }
  });
}

const entry = { id: z.string().trim().min(1).max(128).describe('Exact LimiUI ID or name, e.g. blocks/composer or AIComposer') };
tool('search_components', 'Find LimiUI components, blocks or source recipes by name, ID, keyword or Chinese title. Returns a bounded list without source.', {
  query: z.string().max(120).optional(),
  kind: z.enum(['component', 'block', 'recipe']).optional(),
  limit: z.number().int().min(1).max(20).optional(),
}, catalog.search);
tool('get_component', 'Read LimiUI version, import or copy instructions, styles, documented props or block declarations, related entries and preview links.',
  entry, ({ id }) => catalog.component(id));
tool('get_example', 'Read the complete TSX source for one catalog example. Recipe names are not package exports.',
  entry, ({ id }) => catalog.example(id));
tool('get_tokens', 'Read design token values by group and optional CSS variable name fragment.', {
  group: z.enum(['light', 'darkOverrides', 'typography', 'motion', 'semantic']).optional(),
  filter: z.string().max(100).optional(),
}, catalog.designTokens);

await server.connect(new StdioServerTransport());
