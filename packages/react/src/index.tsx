import type {ButtonHTMLAttributes,ReactNode} from 'react';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>{children:ReactNode;loading?:boolean}
export function Button({children,loading,disabled,...props}:ButtonProps){return <button {...props} disabled={disabled||loading} aria-busy={loading||undefined}>{loading?'Loading…':children}</button>}
