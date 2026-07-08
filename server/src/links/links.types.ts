import { Link } from '../prisma/generated/client';

export type AnonymousLink = Pick<Link, 'slug' | 'url'>;

export interface LinkVisitedEvent {
  linkId: string;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  language?: string;
}
