const ART = {
  book: 'M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20',
  root: 'M3 13h2.500l3 6.500L13 4.500h8M14.500 11l5 6M19.500 11l-5 6',
  flask: 'M9 3.500h6M10 3.500v6L4.800 18.300A1.500 1.500 0 0 0 6 20.500h12a1.500 1.500 0 0 0 1.200-2.200L14 9.500v-6M7.500 14.500h9',
  atom: 'M12 12h.01M12 8c5 0 9 1.800 9 4s-4 4-9 4-9-1.800-9-4 4-4 9-4zM8.500 10c2.500-4.300 6.100-6.900 8-5.800s1.400 5.500-1.100 9.800-6.100 6.900-8 5.800S6 14.300 8.500 10zM15.500 10c2.500 4.300 2.900 8.700 1 9.800s-5.500-1.500-8-5.800-2.900-8.700-1-9.800 5.500 1.500 8 5.800z',
  live: 'M3.500 6h17v11h-17zM8.500 20.500h7M10.500 9v5l4-2.500z',
  result: 'M6 3.500h9l4 4v13H6zM9 12.500l2.200 2.200 4-4.400M14.500 3.500V8H19',
  notes: 'M5 4h14v16.500H5zM8.500 8.500h7M8.500 12h7M8.500 15.500h4',
  phone: 'M5 4h4l1.500 4.500L8 10.200a12 12 0 0 0 5.800 5.800l1.700-2.500L20 15v4c0 .8-.7 1.500-1.500 1.500C10.500 20 4 13.500 3.500 5.500 3.500 4.700 4.200 4 5 4z',
  menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6L6 18',
};
export type IconName = keyof typeof ART;
/** One set of line icons for the whole site. */
export default function Icon({ name, size = 26 }: { name: string; size?: number }) {
  return <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ART[name as IconName] ?? ART.book} /></svg>;
}
export const PlayGlyph = () => <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path fill="currentColor" d="M1 2.200C1 1 2.300.3 3.300.9l11 6.700c1 .6 1 2 0 2.600l-11 6.900C2.300 17.700 1 17 1 15.800z" /></svg>;
