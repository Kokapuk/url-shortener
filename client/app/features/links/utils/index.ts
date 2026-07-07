import type { Link } from '../types';

export type LinkStatus =
  | 'active'
  | 'inactive'
  | 'expired-visits-limit-reached'
  | 'expired'
  | 'visits-limit-reached';

export const getLinkStatus = (link: Link): LinkStatus => {
  if (!link.isActive) {
    return 'inactive';
  }

  const hasExpired = link.expiresAt ? new Date(link.expiresAt).getTime() < Date.now() : false;
  const isVisitsLimitReached = link.visitsLimit === 0;

  if (hasExpired && isVisitsLimitReached) {
    return 'expired-visits-limit-reached';
  } else if (hasExpired) {
    return 'expired';
  } else if (isVisitsLimitReached) {
    return 'visits-limit-reached';
  }

  return 'active';
};
