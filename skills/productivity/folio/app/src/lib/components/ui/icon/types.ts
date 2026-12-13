export type IconArt = { light: string; dark?: string; mask?: boolean };

export type CatalogItem = IconArt & {
  key: string;
  title: string;
  license?: string;
  tags?: string;
  mono?: string;
};
