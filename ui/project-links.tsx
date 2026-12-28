import { useEffect, useState } from 'react';
import { buttonClassName } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { siteLocale, siteText } from './language';

const repo = 'limileo/LimiUI';
const github = 'https://github.com/' + repo;
const starThreshold = 100;

// One lookup for both header layouts. Standalone HTML stays entirely offline.
export function useGitHubStars(enabled: boolean) {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;
    let request: AbortController | undefined;
    async function refresh() {
      if (document.hidden || timer !== undefined || request) return;
      const controller = new AbortController();
      request = controller;
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch('https://api.github.com/repos/' + repo, {
          credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal,
        });
        const data = response.ok ? await response.json() : null;
        const count = data?.stargazers_count;
        if (request) setStars(!data?.private && Number.isSafeInteger(count) && count >= starThreshold ? count : null);
      } catch {
        if (request) setStars(null);
      } finally {
        window.clearTimeout(timeout);
        if (request) {
          request = undefined;
          timer = window.setTimeout(() => {
            timer = undefined;
            refresh();
          }, 5 * 60_000);
        }
      }
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.clearTimeout(timer);
      request?.abort();
      request = undefined;
    };
  }, [enabled]);
  return stars;
}

// Simple Icons 16.0.0 (CC0). Inline the marks so offline previews need no external assets.
const projects = {
  github: {
    href: github,
    label: 'GitHub',
    title: siteText('在 GitHub 查看 LimiUI 仓库', 'View LimiUI on GitHub'),
    size: 18,
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  x: {
    href: 'https://x.com/limi_lab',
    label: '@limi_lab',
    title: siteText('在 X 查看 @limi_lab', 'Visit @limi_lab on X'),
    size: 15,
    path: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
  },
};

export function ProjectLink({ name, variant, stars, size = 'md' }: {
  name: keyof typeof projects;
  variant: 'primary' | 'secondary' | 'ghost';
  stars?: number | null;
  size?: 'md' | 'lg';
}) {
  const { href, label, title, size: iconSize, path } = projects[name];
  const count = name === 'github' ? stars?.toLocaleString(siteLocale) : undefined;
  const description = count ? title + ' · ' + count + siteText(' 个 Star', ' stars') : title;
  return <a className={buttonClassName({ variant, size })} href={href} target="_blank" rel="noopener noreferrer"
    title={description} aria-label={description + siteText('（在新标签页打开）', ' (opens in a new tab)')}>
    <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
    {count ? <span className="project-stars">{count}</span> : variant !== 'ghost' && <span>{label}</span>}
  </a>;
}

declare const UI_LICENSE: string;
declare const UI_NOTICES: string;

export function LicenseLinks({ icons = false }: { icons?: boolean }) {
  const files = [
    { path: 'LICENSE', offline: UI_LICENSE, filename: 'LICENSE.txt', label: siteText('MIT 许可', 'MIT license') },
    { path: 'THIRD_PARTY_NOTICES.md', offline: UI_NOTICES, filename: 'THIRD_PARTY_NOTICES.md', label: siteText('第三方声明', 'Notices') },
  ];
  return <>{files.map(file => (
    <a key={file.path} className={icons ? 'market-text' : undefined}
      href={file.offline || github + '/blob/main/' + file.path}
      {...(file.offline ? { download: file.filename } : { target: '_blank', rel: 'noopener noreferrer' })}>
      {file.label}{icons && <Icon name={file.offline ? 'download' : 'arrow'} />}
    </a>
  ))}</>;
}

export function ProjectLinks({ compact = false, stars }: { compact?: boolean; stars?: number | null }) {
  return <div className="project-links" role="group" aria-label={siteText('项目链接', 'Project links')}>
    <ProjectLink name="github" variant={compact && !stars ? 'ghost' : 'secondary'} stars={stars} />
    <ProjectLink name="x" variant={compact ? 'ghost' : 'secondary'} />
  </div>;
}
