import React, { useState, useRef, useEffect } from 'react'
import './SearchableSelect.css'

export default function SearchableSelect({ 
  options, 
  value, 
  onChange, 
  disabled, 
  placeholder = "Search..." 
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const dropdownRef = useRef(null)
  const inputRef = useRef(null)

  const filteredOptions = options.filter(option => {
    const searchLower = searchQuery.toLowerCase()
    return (
      option.code.toLowerCase().includes(searchLower) ||
      option.name.toLowerCase().includes(searchLower) ||
      option.country.toLowerCase().includes(searchLower)
    )
  })

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
        setSearchQuery('')
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  function handleKeyDown(e) {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setIsOpen(true)
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0)
        break
      case 'Enter':
        e.preventDefault()
        if (filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex].code)
        }
        break
      case 'Escape':
        setIsOpen(false)
        setSearchQuery('')
        break
      default:
        break
    }
  }

  function handleSelect(code) {
    onChange(code)
    setIsOpen(false)
    setSearchQuery('')
    setHighlightedIndex(0)
  }

  const selectedOption = options.find(opt => opt.code === value)
  const displayText = selectedOption 
    ? `${selectedOption.code} ${selectedOption.name}` 
    : placeholder

  return (
    <div className="searchable-select" ref={dropdownRef}>
      <button
        type="button"
        className="searchable-select-trigger"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        onKeyDown={handleKeyDown}
      >
        <span className="selected-text">{displayText}</span>
        <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="searchable-select-dropdown">
          <div className="search-input-wrapper">
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="Search country or code..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setHighlightedIndex(0)
              }}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="options-list">
            {filteredOptions.map((option, index) => (
              <button
                key={option.code}
                className={`option-item ${index === highlightedIndex ? 'highlighted' : ''} ${value === option.code ? 'selected' : ''}`}
                onClick={() => handleSelect(option.code)}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                <span className="option-country">{option.country}</span>
                <span className="option-name">{option.name}</span>
                <span className="option-code">{option.code}</span>
              </button>
            ))}
          </div>

          {filteredOptions.length === 0 && (
            <div className="no-results">No countries found</div>
          )}
        </div>
      )}
    </div>
  )
}
