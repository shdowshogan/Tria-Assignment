import React, { useRef, useState } from 'react'
import './ImportContacts.css'

function parseCSV(text) {
  const lines = text.split('\n').filter(l => l.trim())
  const contacts = []
  
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''))
    if (parts.length >= 1 && parts[0]) {
      contacts.push({
        name: parts[0] || '',
        email: parts[1] || '',
        phone: parts[2] || ''
      })
    }
  }
  return contacts
}

function parseVCF(text) {
  const contacts = []
  const vcards = text.split('BEGIN:VCARD')
  
  for (const vcard of vcards) {
    if (!vcard.trim()) continue
    
    let name = '', email = '', phone = ''
    const lines = vcard.split('\n')
    
    for (const line of lines) {
      if (line.startsWith('FN:')) name = line.substring(3).trim()
      else if (line.startsWith('EMAIL')) email = line.split(':')[1]?.trim() || ''
      else if (line.startsWith('TEL')) phone = line.split(':')[1]?.trim() || ''
    }
    
    if (name) contacts.push({ name, email, phone })
  }
  return contacts
}

export default function ImportContacts({ onImport }) {
  const [isDragging, setIsDragging] = useState(false)
  const [status, setStatus] = useState('')
  const fileInputRef = useRef(null)

  function handleFile(file) {
    if (!file) return
    
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv', 'vcf'].includes(ext)) {
      setStatus('❌ Only CSV and VCF files supported')
      setTimeout(() => setStatus(''), 3000)
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target.result
        const contacts = ext === 'csv' ? parseCSV(text) : parseVCF(text)
        
        if (contacts.length === 0) {
          setStatus('⚠️ No contacts found in file')
        } else {
          onImport(contacts)
          setStatus(`✅ Imported ${contacts.length} contact${contacts.length > 1 ? 's' : ''}!`)
        }
        setTimeout(() => setStatus(''), 3000)
      } catch (err) {
        setStatus('❌ Error parsing file')
        setTimeout(() => setStatus(''), 3000)
      }
    }
    reader.readAsText(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  function handleDragOver(e) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave() {
    setIsDragging(false)
  }

  function handleFileInput(e) {
    const file = e.target.files[0]
    handleFile(file)
    e.target.value = ''
  }

  return (
    <div className="import-section">
      <div
        className={`dropzone ${isDragging ? 'dragging' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="dropzone-content">
          <span className="dropzone-icon">📂</span>
          <p className="dropzone-text">
            {isDragging ? 'Drop your file here!' : 'Drag & drop CSV or VCF file, or click to browse'}
          </p>
          {status && <p className="import-status">{status}</p>}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.vcf"
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  )
}
