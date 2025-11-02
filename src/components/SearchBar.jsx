import React from 'react'
import './SearchBar.css'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="searchbar">
      <input
        aria-label="Search contacts by name, email, or phone"
        placeholder="Search by name, email, or phone..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  )
}
