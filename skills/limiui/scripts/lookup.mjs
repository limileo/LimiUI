import { projectCatalog } from './catalog.mjs';

const [action, query, option] = process.argv.slice(2);
try {
  const catalog = projectCatalog(process.cwd());
  let result;
  if (action === 'search') result = catalog.search({ query, kind: option });
  else if (action === 'component' && query) result = catalog.component(query);
  else if (action === 'example' && query) result = catalog.example(query).code;
  else if (action === 'tokens') result = catalog.designTokens({ group: query, filter: option });
  else throw Error('Expected search [query] [kind], component <id>, example <id> or tokens [group] [filter].');
  process.stdout.write(typeof result === 'string' ? result : JSON.stringify(result, null, 2) + '\n');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
