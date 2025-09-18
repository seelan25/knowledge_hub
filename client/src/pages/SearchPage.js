import React, { useState } from "react";
import api from "../services/api";

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.get(`/documents/search?q=${query}`);
      setResults(data);
    } catch (err) {
      console.error(err);
      alert("Search failed");
    }
  };

  return (
    <div>
      <h2>Search Documents</h2>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div>
        {results.map((doc) => (
          <div key={doc._id} style={{ border: "1px solid #ddd", margin: "10px", padding: "10px" }}>
            <h3>{doc.title}</h3>
            <p>{doc.summary}</p>
            <small>Tags: {doc.tags?.join(", ")}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchPage;
