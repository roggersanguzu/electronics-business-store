"use client";
import { Moon,Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const eventName="musema-theme-change";
function subscribe(callback:()=>void){window.addEventListener(eventName,callback);return()=>window.removeEventListener(eventName,callback)}
function snapshot(){return document.documentElement.classList.contains("dark")?"dark":"light"}
function serverSnapshot(){return "light"}
export function ThemeToggle({compact=false}:{compact?:boolean}){const theme=useSyncExternalStore(subscribe,snapshot,serverSnapshot);function toggle(){const next=theme==="dark"?"light":"dark";document.documentElement.classList.toggle("dark",next==="dark");document.documentElement.style.colorScheme=next;localStorage.setItem("musema-theme",next);window.dispatchEvent(new Event(eventName))}return <button onClick={toggle} type="button" aria-label={`Switch to ${theme==="dark"?"light":"dark"} theme`} title={`Switch to ${theme==="dark"?"light":"dark"} theme`} className={`rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${compact?"p-2.5":"flex items-center gap-2 px-3 py-2 text-sm font-bold"}`}>{theme==="dark"?<Sun size={19}/>:<Moon size={19}/>} {!compact&&<span>{theme==="dark"?"Light":"Dark"}</span>}</button>}
