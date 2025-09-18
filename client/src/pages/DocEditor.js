import React, {useState, useEffect} from 'react';
import API from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';

export default function DocEditor(){
  const { id } = useParams();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  useEffect(()=> {
    if (!id) return;
    (async ()=>{ const r = await API.get(`/docs/${id}`); setTitle(r.data.title); setContent(r.data.content); })();
  }, [id]);

  const save = async () => {
    if (!id) await API.post('/docs', { title, content });
    else await API.put(`/docs/${id}`, { title, content });
    nav('/');
  };

  return (
    <div>
      <h2>{id ? 'Edit Doc' : 'New Doc'}</h2>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" style={{width:'100%'}} /><br/>
      <textarea value={content} onChange={e=>setContent(e.target.value)} rows={14} style={{width:'100%'}} /><br/>
      <button onClick={save}>Save</button>
    </div>
  );
}
