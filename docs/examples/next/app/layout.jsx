import 'limiui/styles.css';
import 'limiui/blocks.css';
import '../theme.css';

export const metadata = { title: 'LimiUI · Next.js' };

export default function Layout({ children }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
