import Link from 'next/link';
export default function NotFound() { return <div className="desk"><div className="wrap"><h1>We can’t find that page</h1><p className="lead">The link may be old or mistyped.</p><p style={{ marginTop: 28 }}><Link className="btn" href="/">Go to the home page</Link></p></div></div>; }
