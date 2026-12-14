import { createContext, use } from 'react';

export const ToastContext = createContext<(message: string) => void>(() => {});

/** Confirms something that worked. Show failures next to what failed instead. */
export const useToast = () => use(ToastContext);
