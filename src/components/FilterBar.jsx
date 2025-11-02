import React from 'react'
import './FilterBar.css'

export default function FilterBar({ activeFilter, onFilterChange, groups, onManageGroups, contactCounts }) {
  return (
    <div className="filter-bar">
      <div className="filter-buttons">
        <button
          className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => onFilterChange('all')}
        >
          <span className="filter-icon">📋</span>
          <span className="filter-label">All Contacts</span>
          <span className="filter-count">{contactCounts.all}</span>
        </button>

        <button
          className={`filter-btn ${activeFilter === 'favorites' ? 'active' : ''}`}
          onClick={() => onFilterChange('favorites')}
        >
          <span className="filter-icon">⭐</span>
          <span className="filter-label">Favorites</span>
          <span className="filter-count">{contactCounts.favorites}</span>
        </button>

        <div className="filter-divider"></div>

        {groups.map(group => (
          <button
            key={group}
            className={`filter-btn ${activeFilter === group ? 'active' : ''}`}
            onClick={() => onFilterChange(group)}
          >
            <span className="filter-icon">👥</span>
            <span className="filter-label">{group}</span>
            <span className="filter-count">{contactCounts.groups[group] || 0}</span>
          </button>
        ))}

        <button className="filter-btn manage-groups-btn" onClick={onManageGroups}>
          <span className="filter-icon">⚙️</span>
          <span className="filter-label">Manage Groups</span>
        </button>
      </div>
    </div>
  )
}
