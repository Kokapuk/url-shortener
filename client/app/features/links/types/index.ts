export interface Link {
  id: string;
  slug: string;
  url: string;
  isActive: boolean;
  expiresAt?: string;
  visitsLimit?: number;
  createdAt: string;
}

export type AnonymousLink = Pick<Link, 'slug' | 'url'>;

export type CreateLinkDto = Omit<Link, 'id' | 'createdAt' | 'expiresAt' | 'visitsLimit'> & {
  expiresAt: Date | null;
  visitsLimit: number | null;
};
export type UpdateLinkDto = CreateLinkDto;

export interface Visit {
  id: string;
  linkId: string;
  ipAddress: string | null;
  userAgent: string | null;
  referrer: string | null;
  language: string | null;
  visitedAt: string;
}
