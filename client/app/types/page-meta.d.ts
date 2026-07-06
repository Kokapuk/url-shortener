declare module '#app' {
  interface PageMeta {
    guard?: 'authOnly' | 'guestOnly' | false;
  }
}
export {};
