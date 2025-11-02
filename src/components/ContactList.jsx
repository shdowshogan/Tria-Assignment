import React, { useState, useEffect } from 'react'
import './ContactList.css'
import { fetchCountryCodes } from '../utils/countryCodes'
import SearchableSelect from './SearchableSelect'

function ContactItem({ contact, onDelete, onEdit, onToggleFavorite, onUpdateGroups, groups }) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedContact, setEditedContact] = useState({ ...contact })
  const [editCountryCode, setEditCountryCode] = useState('+1')
  const [editPhoneNumber, setEditPhoneNumber] = useState('')
  const [errors, setErrors] = useState({ email: '', phone: '' })
  const [countryCodes, setCountryCodes] = useState([])
  const [isLoadingCodes, setIsLoadingCodes] = useState(true)
  const [showGroupSelector, setShowGroupSelector] = useState(false)
  const groupDropdownRef = React.useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (groupDropdownRef.current && !groupDropdownRef.current.contains(event.target)) {
        setShowGroupSelector(false)
      }
    }

    if (showGroupSelector) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showGroupSelector])

  useEffect(() => {
    async function loadCountryCodes() {
      try {
        const codes = await fetchCountryCodes()
        setCountryCodes(codes)
      } catch (error) {
        console.error('Failed to load country codes:', error)
      } finally {
        setIsLoadingCodes(false)
      }
    }
    
    if (isEditing) {
      loadCountryCodes()
    }
  }, [isEditing])

  function validateEmail(email) {
    if (!email) return true // Empty is OK
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function validatePhone(phone) {
    if (!phone) return true // Empty is OK
    // Allow only digits, spaces, hyphens, and parentheses
    const phoneRegex = /^[\d\s\-()]+$/
    return phoneRegex.test(phone)
  }

  function handleDelete() {
    if (showConfirm) {
      onDelete(contact.id)
    } else {
      setShowConfirm(true)
      setTimeout(() => setShowConfirm(false), 3000)
    }
  }

  function handleEdit() {
    setIsEditing(true)
    setEditedContact({ ...contact })
    setErrors({ email: '', phone: '' })
    
    // Separate country code from phone number
    const phoneMatch = contact.phone?.match(/^(\+\d+)\s*(.*)$/)
    if (phoneMatch) {
      setEditCountryCode(phoneMatch[1])
      setEditPhoneNumber(phoneMatch[2])
    } else {
      setEditCountryCode('+1')
      setEditPhoneNumber(contact.phone || '')
    }
  }

  function handleEmailChange(value) {
    setEditedContact({ ...editedContact, email: value })
    if (value && !validateEmail(value)) {
      setErrors({ ...errors, email: 'Invalid email format' })
    } else {
      setErrors({ ...errors, email: '' })
    }
  }

  function handlePhoneChange(value) {
    setEditPhoneNumber(value)
    if (value && !validatePhone(value)) {
      setErrors({ ...errors, phone: 'Only numbers, spaces, and - ( ) allowed' })
    } else {
      setErrors({ ...errors, phone: '' })
    }
  }

  function handleCountryCodeChange(code) {
    setEditCountryCode(code)
  }

  function handleSave() {
    if (!editedContact.name.trim()) {
      return
    }
    
    if (editedContact.email && !validateEmail(editedContact.email)) {
      setErrors({ ...errors, email: 'Please enter a valid email' })
      return
    }

    if (editPhoneNumber && !validatePhone(editPhoneNumber)) {
      setErrors({ ...errors, phone: 'Please enter a valid phone number' })
      return
    }

    // Combine country code with phone number only when saving
    const fullPhone = editPhoneNumber.trim() ? `${editCountryCode} ${editPhoneNumber.trim()}` : ''
    
    onEdit(contact.id, {
      ...editedContact,
      phone: fullPhone
    })
    setIsEditing(false)
  }

  function handleCancel() {
    setIsEditing(false)
    setEditedContact({ ...contact })
    setEditCountryCode('+1')
    setEditPhoneNumber('')
    setErrors({ email: '', phone: '' })
  }

  if (isEditing) {
    return (
      <div className="contact-item editing">
        <div className="contact-avatar">
          {editedContact.name.charAt(0).toUpperCase() || '?'}
        </div>
        <div className="contact-main edit-form">
          <input
            className="edit-input name-input"
            value={editedContact.name}
            onChange={(e) => setEditedContact({ ...editedContact, name: e.target.value })}
            placeholder="Name (required)"
            autoFocus
          />
          <div className="edit-inputs">
            <div className="input-group">
              <input
                className={`edit-input ${errors.email ? 'error' : ''}`}
                type="email"
                value={editedContact.email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="Email"
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>
            <div className="input-group phone-group">
              <div className="phone-input-wrapper">
                <SearchableSelect
                  options={countryCodes}
                  value={editCountryCode}
                  onChange={handleCountryCodeChange}
                  disabled={isLoadingCodes}
                  placeholder={isLoadingCodes ? "Loading..." : "Select country"}
                />
                <input
                  className={`edit-input phone-input ${errors.phone ? 'error' : ''}`}
                  type="tel"
                  value={editPhoneNumber}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="Phone number"
                />
              </div>
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
          </div>
        </div>
        <div className="edit-actions">
          <button 
            className="save-btn" 
            onClick={handleSave} 
            aria-label="Save changes"
            disabled={!!errors.email || !!errors.phone || !editedContact.name.trim()}
          >
            ✓
          </button>
          <button className="cancel-btn" onClick={handleCancel} aria-label="Cancel editing">
            ✕
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`contact-item ${showGroupSelector ? 'dropdown-open' : ''}`}>
      <div className="contact-avatar">
        {contact.name.charAt(0).toUpperCase()}
      </div>
      <div className="contact-main">
        <div className="contact-header">
          <div className="contact-name">{contact.name}</div>
          <button 
            className={`favorite-btn ${contact.isFavorite ? 'active' : ''}`}
            onClick={() => onToggleFavorite(contact.id)}
            title={contact.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {contact.isFavorite ? '⭐' : '☆'}
          </button>
        </div>
        <div className="contact-details">
          {contact.email && <div className="contact-email">📧 {contact.email}</div>}
          {contact.phone && <div className="contact-phone">📞 {contact.phone}</div>}
        </div>
        {contact.createdAt && (
          <div className="contact-timestamp">
            <span className="timestamp-icon">🕒</span>
            <span className="timestamp-text">
              Added: {new Date(contact.createdAt).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
              })} at {new Date(contact.createdAt).toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          </div>
        )}
        {contact.groups && contact.groups.length > 0 && (
          <div className="contact-groups">
            {contact.groups.map(group => (
              <span key={group} className="group-badge">{group}</span>
            ))}
          </div>
        )}
      </div>
      <div className="contact-actions">
        <button 
          className="groups-btn"
          onClick={() => setShowGroupSelector(!showGroupSelector)}
          title="Manage groups"
        >
          👥
        </button>
        <button 
          className="edit-btn"
          onClick={handleEdit}
          aria-label="Edit contact"
        >
          ✏️
        </button>
        <button 
          className={`delete-btn ${showConfirm ? 'confirm' : ''}`}
          onClick={handleDelete}
          aria-label={showConfirm ? 'Confirm delete' : 'Delete contact'}
        >
          {showConfirm ? '✓ Confirm?' : '🗑️'}
        </button>
      </div>
      
      {showGroupSelector && (
        <div className="group-selector-dropdown" ref={groupDropdownRef}>
          <div className="group-selector-header">Manage Groups</div>
          <div className="group-options">
            {groups && groups.map(group => (
              <label key={group} className="group-option">
                <input
                  type="checkbox"
                  checked={contact.groups && contact.groups.includes(group)}
                  onChange={(e) => {
                    const currentGroups = contact.groups || []
                    const newGroups = e.target.checked
                      ? [...currentGroups, group]
                      : currentGroups.filter(g => g !== group)
                    onUpdateGroups(contact.id, newGroups)
                  }}
                />
                <span className="checkbox-custom"></span>
                <span>{group}</span>
              </label>
            ))}
            {(!groups || groups.length === 0) && (
              <div className="no-groups-msg">No groups available. Create groups first!</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ContactList({ contacts, onDelete, onEdit, onToggleFavorite, onUpdateGroups, groups }) {
  if (!contacts.length) return <div className="empty">No contacts found. Try adding one below! 👇</div>
  return (
    <div className="contact-list">
      {contacts.map(c => (
        <ContactItem 
          key={c.id} 
          contact={c} 
          onDelete={onDelete} 
          onEdit={onEdit}
          onToggleFavorite={onToggleFavorite}
          onUpdateGroups={onUpdateGroups}
          groups={groups}
        />
      ))}
    </div>
  )
}
