export function mountFilm(options: {
  root: HTMLElement;
  names: Record<string, string>;
  callUrl: string;
  openProject: (id: string) => void;
  panelOpen: () => boolean;
}): () => void;
