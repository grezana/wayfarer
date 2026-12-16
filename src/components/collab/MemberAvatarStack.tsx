import React, { useMemo, useState } from 'react';
import type { TripRole } from '../../db';
import type { PublicUserProfile } from '../../firebase/syncService';

const AVATAR_TONES = [
  { bg: 'var(--thm-1)', fg: '#FFFFFF' },
  { bg: 'var(--thm-2)', fg: '#FFFFFF' },
  { bg: 'var(--thm-3)', fg: '#FFFFFF' },
  { bg: 'var(--thm-4)', fg: '#FFFFFF' },
  { bg: 'var(--thm-5)', fg: '#09090B' },
  { bg: 'var(--thm-6)', fg: '#FFFFFF' },
];

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneForSeed(seed: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export interface MemberAvatarProps {
  uid?: string;
  name: string;
  photoURL?: string;
  size?: number;
  ringColor?: string;
  isOnline?: boolean;
  className?: string;
}

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  uid,
  name,
  photoURL,
  size = 28,
  ringColor = 'var(--bg)',
  isOnline = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safePhoto =
    !imgFailed && photoURL && /^https?:\/\//i.test(photoURL.trim())
      ? photoURL.trim()
      : null;
  const tone = getToneForSeed(uid || name);
  const fontSize = Math.max(9, Math.round(size * 0.36));
  const dotSize = Math.max(7, Math.round(size * 0.28));

  return (
    <span
      title={isOnline ? `${name} (viewing now)` : name}
      style={{ width: size, height: size }}
      className={['relative inline-flex shrink-0 select-none', className]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        style={{
          width: size,
          height: size,
          fontSize,
          boxShadow: `0 0 0 2px ${ringColor}`,
          backgroundColor: safePhoto ? 'var(--surface)' : tone.bg,
          color: tone.fg,
        }}
        className="inline-flex items-center justify-center rounded-full overflow-hidden w-full h-full font-bold"
      >
        {safePhoto ? (
          <img
            src={safePhoto}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          getInitials(name)
        )}
      </span>
      {isOnline && (
        <span
          aria-label="Viewing now"
          style={{
            width: dotSize,
            height: dotSize,
            backgroundColor: 'var(--presence, #3DDC84)',
            boxShadow: `0 0 0 1.5px ${ringColor}`,
          }}
          className="absolute -bottom-0.5 -right-0.5 rounded-full pointer-events-none"
        />
      )}
    </span>
  );
};

export interface MemberAvatarStackProps {
  members?: Record<string, TripRole>;
  ownerId?: string;
  profiles: Record<string, PublicUserProfile>;
  currentUid?: string;
  activeUids?: Set<string>;
  maxVisible?: number;
  size?: number;
  ringColor?: string;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

const ROLE_ORDER: Record<TripRole, number> = {
  owner: 0,
  editor: 1,
  viewer: 2,
};

export function getSortedMemberEntries(
  members: Record<string, TripRole> | undefined,
  ownerId: string | undefined,
  currentUid: string | undefined
): Array<[string, TripRole]> {
  const normalized: Record<string, TripRole> = { ...(members ?? {}) };
  if (ownerId && !normalized[ownerId]) {
    normalized[ownerId] = 'owner';
  }
  return Object.entries(normalized).sort(([uidA, roleA], [uidB, roleB]) => {
    const roleDiff = ROLE_ORDER[roleA] - ROLE_ORDER[roleB];
    if (roleDiff !== 0) return roleDiff;
    if (uidA === currentUid) return -1;
    if (uidB === currentUid) return 1;
    return uidA.localeCompare(uidB);
  });
}

export const MemberAvatarStack: React.FC<MemberAvatarStackProps> = ({
  members,
  ownerId,
  profiles,
  currentUid,
  activeUids,
  maxVisible = 3,
  size = 26,
  ringColor = 'var(--bg)',
  onClick,
  ariaLabel = 'Trip members',
  className = '',
}) => {
  const sortedEntries = useMemo(
    () => getSortedMemberEntries(members, ownerId, currentUid),
    [members, ownerId, currentUid]
  );

  if (sortedEntries.length === 0) return null;

  const visible = sortedEntries.slice(0, maxVisible);
  const overflowCount = Math.max(0, sortedEntries.length - visible.length);

  const stackBody = (
    <span className="inline-flex items-center -space-x-2">
      {visible.map(([uid, role]) => {
        const profile = profiles[uid];
        const fallbackName =
          uid === currentUid
            ? 'You'
            : role === 'owner'
              ? 'Owner'
              : 'Member';
        const displayName = profile?.displayName || fallbackName;
        return (
          <MemberAvatar
            key={uid}
            uid={uid}
            name={displayName}
            photoURL={profile?.photoURL}
            size={size}
            ringColor={ringColor}
            isOnline={Boolean(activeUids?.has(uid))}
          />
        );
      })}
      {overflowCount > 0 && (
        <span
          style={{
            width: size,
            height: size,
            fontSize: Math.max(10, Math.round(size * 0.36)),
            boxShadow: `0 0 0 2px ${ringColor}`,
            backgroundColor: 'var(--surface)',
            color: 'var(--accent)',
          }}
          className="inline-flex items-center justify-center rounded-full font-bold tabular-nums shrink-0"
        >
          +{overflowCount}
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        title={`${sortedEntries.length} ${sortedEntries.length === 1 ? 'member' : 'members'}`}
        className={[
          'inline-flex items-center rounded-full p-0.5 cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {stackBody}
      </button>
    );
  }

  return (
    <span
      aria-label={ariaLabel}
      className={['inline-flex items-center shrink-0', className].filter(Boolean).join(' ')}
    >
      {stackBody}
    </span>
  );
};
