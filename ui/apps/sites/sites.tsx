import { Gateway } from './gateway';
import { Notes } from './notes';
import { Vault } from './vault';
import { BuildDay } from './build-day';
import type { SiteProps } from './shared';
import type { SiteId } from './pages';

const views = { gateway: Gateway, notes: Notes, vault: Vault, build: BuildDay };
export function Sites({ page, ...props }: SiteProps & { page: SiteId }) {
  const Page = views[page];
  return <Page {...props}/>;
}
