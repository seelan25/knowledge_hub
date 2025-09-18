import React, {useState} from 'react';
import API from '../services/api';

export default function QA(){
  const [q, setQ] = useState('');
  const [ans, setAns] = useState(null);
  const ask = async () => {
    const r = await API.post('/qa', { question: q });
    setAns(r.data);
  };
  return (
    <div>
      <h2>Team Q&A</h2>
      <input value={q} onChange={e=>setQ(e.target.value)} style={{width:'60%'}} placeholder="Ask about team docs..." />
      <button onClick={ask}>Ask</button>
      {ans && (
        <div style={{marginTop:12, border:'1px solid #ddd', padding:12}}>
          <h4>Answer</h4>
          <div>{ans.answer}</div>
          <h5>Sources</h5>
          <ul>{(ans.sources||[]).map(s => <li key={s.id}>{s.title}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
