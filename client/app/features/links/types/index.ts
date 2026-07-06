export interface Link {
  id: string;
  slug: string;
  url: string;
  createdAt: string;
  isActive: boolean;
}

export type AnonymousLink = Omit<Link, 'id' | 'createdAt'>;
