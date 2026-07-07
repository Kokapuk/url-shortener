import { Link } from '../prisma/generated/client';

export type AnonymousLink = Pick<Link, 'slug' | 'url'>;
