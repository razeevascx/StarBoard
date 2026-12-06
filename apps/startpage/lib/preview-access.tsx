import { createContext } from 'react';

export type PreviewAccess = {
  enabled: boolean;
  getToken?: () => Promise<string | null>;
};

export const PreviewAccessContext = createContext<PreviewAccess>({ enabled: false });
