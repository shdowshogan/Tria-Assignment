import React, { useState, useEffect } from 'react'
import './AddContact.css'
import { fetchCountryCodes } from '../utils/countryCodes'
import SearchableSelect from './SearchableSelect'

export default function AddContact({ onAdd, groups }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [countryCode, setCountryCode] = useState('+1')
  const [selectedGroups, setSelectedGroups] = useState([])
  const [errors, setErrors] = useState({ email: '', phone: '' })
  const [countryCodes, setCountryCodes] = useState([])
  const [isLoadingCodes, setIsLoadingCodes] = useState(true)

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
    
    loadCountryCodes()
  }, [])

  function validateEmail(email) {
    if (!email) return true
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  function validatePhone(phone) {
    if (!phone) return true
    const phoneRegex = /^[\d\s\-()]+$/
    return phoneRegex.test(phone)
  }

  function handleEmailChange(value) {
    setEmail(value)
    if (value && !validateEmail(value)) {
      setErrors({ ...errors, email: 'Invalid email format' })
    } else {
      setErrors({ ...errors, email: '' })
    }
  }

  function handlePhoneChange(value) {
    setPhone(value)
    if (value && !validatePhone(value)) {
      setErrors({ ...errors, phone: 'Only numbers, spaces, and - ( ) allowed' })
    } else {
      setErrors({ ...errors, phone: '' })
    }
  }

  function submit(e) {
    e.preventDefault()
    
    if (!name.trim()) return
    
    if (email && !validateEmail(email)) {
      setErrors({ ...errors, email: 'Please enter a valid email' })
      return
    }

    if (phone && !validatePhone(phone)) {
      setErrors({ ...errors, phone: 'Please enter a valid phone number' })
      return
    }

    const fullPhone = phone.trim() ? `${countryCode} ${phone.trim()}` : ''
    onAdd({ 
      name: name.trim(), 
      email: email.trim(), 
      phone: fullPhone,
      groups: selectedGroups
    })
    
    setName('')
    setEmail('')
    setPhone('')
    setSelectedGroups([])
    setCountryCode('+1')
    setErrors({ email: '', phone: '' })
  }

  return (
    <form className="add-contact" onSubmit={submit}>
      <h3>Add Contact</h3>
      <div className="fields">
        <div className="input-group">
          <input 
            placeholder="Full name (required)" 
            value={name} 
            onChange={e => setName(e.target.value)}
            required
          />
        </div>
        <div className="input-group">
          <input 
            className={errors.email ? 'error' : ''}
            type="email"
            placeholder="Email" 
            value={email} 
            onChange={e => handleEmailChange(e.target.value)}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
        <div className="input-group phone-group">
          <div className="phone-input-wrapper">
            <SearchableSelect
              options={countryCodes}
              value={countryCode}
              onChange={setCountryCode}
              disabled={isLoadingCodes}
              placeholder={isLoadingCodes ? "Loading..." : "Select country"}
            />
            <input 
              className={errors.phone ? 'error' : ''}
              type="tel"
              placeholder="Phone" 
              value={phone} 
              onChange={e => handlePhoneChange(e.target.value)}
            />
          </div>
          {errors.phone && <span className="error-text">{errors.phone}</span>}
        </div>
        {groups && groups.length > 0 && (
          <div className="input-group">
            <label className="group-label">Add to Groups (optional)</label>
            <div className="groups-selector">
              {groups.map(group => (
                <label key={group} className="group-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedGroups.includes(group)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedGroups([...selectedGroups, group])
                      } else {
                        setSelectedGroups(selectedGroups.filter(g => g !== group))
                      }
                    }}
                  />
                  <span className="checkbox-custom"></span>
                  <span className="group-name">{group}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
      <button 
        type="submit"
        disabled={!name.trim() || !!errors.email || !!errors.phone}
      >
        Add Contact
      </button>
    </form>
  )
}
