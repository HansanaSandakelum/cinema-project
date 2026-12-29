const files = import.meta.glob<string>('../posters/*.jpg', { eager: true, import: 'default' });

/** Address of a supplied poster, by file name without ".jpg". */
export function suppliedPoster(name: string): string {
  const address = files[`../posters/${name}.jpg`];
  if (!address) throw new Error(`There is no supplied poster called ${name}`);
  return address;
}
