import { useLimiLocale, Avatar } from '@/components/ui';

// 将 src 换成用户的头像地址。
export default function AvatarDemo({ src = '/images/users/limi-avatar.png' }: { src?: string }) {
  const { localize } = useLimiLocale();
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
      <Avatar name={localize("陈晨", "Chen Chen")} src={src} size={44} />
      <Avatar name="Lena Park" size={44} />
      <Avatar name={localize("刘晓", "Xiao Liu")} size={44} style={{ color: 'var(--limi-positive)' }} />
      <Avatar name={localize("访客", "Guest")} size={44} style={{ color: 'var(--limi-fg-muted)' }} fallback={
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 7 0 0 1 16 0" />
        </svg>
      } />
    </div>
  );
}
