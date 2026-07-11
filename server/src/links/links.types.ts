import { Link } from '../prisma/generated/client';

export type AnonymousLink = Pick<Link, 'slug' | 'url'>;

export interface LinkVisitedEvent {
  link: Link;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  language?: string;
}
