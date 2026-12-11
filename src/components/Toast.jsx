import { useEffect, useState } from 'react';

let push = () => {};
export function toast(msg) { push(msg); }

export default function Toast() {
  const [msg, setMsg] = useState('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    let t;
    push = (m) => { setMsg(m); setOn(true); clearTimeout(t); t = setTimeout(() => setOn(false), 2200); };
    return () => clearTimeout(t);
  }, []);
  return <div className={`toast${on ? ' on' : ''}`} role="status">{msg}</div>;
}
