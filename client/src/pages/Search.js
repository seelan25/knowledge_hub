import React, {useState} from 'react';
import API from '../services/api';

export default function SearchPage(){
  const [q, setQ] = useState('');
  const [semantic, setSemantic] = useState(true);
  const [results, setResults] = useState([]);
  const search = async () => {
    const r = await API.post('/search', { query: q, semantic });
    setResults(r.data.results || []);
  };
  return (
    <div>
      <h2>Search</h2>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search query..." style={{width:'60%'}} />
      <label><input type="checkbox" checked={semantic} onChange={e=>setSemantic(e.target.checked)} /> Semantic</label>
      <button onClick={search}>Search</button>
      <div>
        {results.map(r => (
          <div key={r._id} style={{border:'1px solid #ddd', padding:8, marginTop:8}}>
            <h3>{r.title}</h3>
            <p>{r.summary}</p>
            {r.score && <small>score: {r.score.toFixed(4)}</small>}
          </div>
        ))}
      </div>
    </div>
  );
}
