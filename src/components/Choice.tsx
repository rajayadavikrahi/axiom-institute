'use client';
import { createContext, useContext, useState } from 'react';
/** The class a visitor picked on the route. The lecture list and the enquiry form follow it. */
type Choice = { cls: string; setCls: (c: string) => void; play: string; setPlay: (id: string) => void };
const Ctx = createContext<Choice>({ cls: '', setCls: () => {}, play: '', setPlay: () => {} });
export const useChoice = () => useContext(Ctx);
export default function ChoiceProvider({ children }: { children: React.ReactNode }) {
  const [cls, setCls] = useState(''), [play, setPlay] = useState('');
  return <Ctx.Provider value={{ cls, setCls, play, setPlay }}>{children}</Ctx.Provider>;
}
