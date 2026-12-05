import { createContext, useContext } from 'react';

export const AppContext = createContext({ ready: true, navTheme: 'dark', setNavTheme: () => {} });
export const useApp = () => useContext(AppContext);
