import {ComponentProps,ReactNode,useState} from 'react';
export function Button(props:ComponentProps<'button'>){return <button {...props}/>;}
export function Panel({children}:{children:ReactNode}){return <section className="panel">{children}</section>;}
export function useToggle(){const [open,setOpen]=useState(false);return {open,toggle:()=>setOpen(v=>!v),close:()=>setOpen(false)};}
