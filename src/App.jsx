import React, { useState, useMemo, useEffect } from 'react'
import ContactList from './components/ContactList'
import SearchBar from './components/SearchBar'
import AddContact from './components/AddContact'
import ImportContacts from './components/ImportContacts'
import ThemeToggle from './components/ThemeToggle'
import FilterBar from './components/FilterBar'
import GroupManager from './components/GroupManager'
import { ThemeProvider } from './context/ThemeContext'

const initialContacts = [
  { id: 1, name: 'Alice Johnson', phone: '555-1234', email: 'alice@example.com', groups: [], isFavorite: false, createdAt: Date.now() - 3000000 },
  { id: 2, name: 'Bob Smith', phone: '555-5678', email: 'bob@example.com', groups: [], isFavorite: false, createdAt: Date.now() - 2000000 },
  { id: 3, name: 'Charlie Brown', phone: '555-9012', email: 'charlie@example.com', groups: [], isFavorite: false, createdAt: Date.now() - 1000000 }
]

const defaultGroups = ['Family', 'Friends', 'Work', 'Office']

function AppContent() {
  const [contacts, setContacts] = useState(() => {
    const saved = localStorage.getItem('contacts')
    return saved ? JSON.parse(saved) : initialContacts
  })
  
  const [groups, setGroups] = useState(() => {
    const saved = localStorage.getItem('contactGroups')
    return saved ? JSON.parse(saved) : defaultGroups
  })
  
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all') // 'all', 'favorites', or group name
  const [showGroupManager, setShowGroupManager] = useState(false)

  useEffect(() => {
    localStorage.setItem('contacts', JSON.stringify(contacts))
  }, [contacts])

  useEffect(() => {
    localStorage.setItem('contactGroups', JSON.stringify(groups))
  }, [groups])

  const filtered = useMemo(() => {
    let result = [...contacts]
    
    // Apply group/favorite filter
    if (activeFilter === 'favorites') {
      result = result.filter(c => c.isFavorite)
    } else if (activeFilter !== 'all') {
      // Filter by group name
      result = result.filter(c => c.groups && c.groups.includes(activeFilter))
    }
    
    // Apply search query
    const q = query.trim().toLowerCase()
    if (q) {
      result = result.filter(c => 
        c.name.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.phone && c.phone.toLowerCase().includes(q))
      )
    }
    
    // Sort by createdAt (latest first)
    result.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    
    return result
  }, [contacts, query, activeFilter])

  function addContact(contact) {
    setContacts(prev => [
      ...prev,
      { 
        ...contact, 
        id: prev.length ? Math.max(...prev.map(p => p.id)) + 1 : 1,
        groups: contact.groups || [],
        isFavorite: false,
        createdAt: Date.now()
      }
    ])
  }

  function deleteContact(id) {
    setContacts(prev => prev.filter(c => c.id !== id))
  }

  function editContact(id, updatedContact) {
    setContacts(prev => prev.map(c => 
      c.id === id ? { ...c, ...updatedContact } : c
    ))
  }

  function importContacts(newContacts) {
    setContacts(prev => {
      const maxId = prev.length ? Math.max(...prev.map(p => p.id)) : 0
      const withIds = newContacts.map((c, i) => ({ 
        ...c, 
        id: maxId + i + 1,
        groups: c.groups || [],
        isFavorite: c.isFavorite || false,
        createdAt: Date.now() + i
      }))
      return [...prev, ...withIds]
    })
  }

  function toggleFavorite(id) {
    setContacts(prev => prev.map(c => 
      c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
    ))
  }

  function updateContactGroups(id, newGroups) {
    setContacts(prev => prev.map(c => 
      c.id === id ? { ...c, groups: newGroups } : c
    ))
  }

  function addGroup(groupName) {
    if (groupName && !groups.includes(groupName)) {
      setGroups(prev => [...prev, groupName])
    }
  }

  function deleteGroup(groupName) {
    // Reset filter if we're on the deleted group
    if (activeFilter === groupName) {
      setActiveFilter('all')
    }
    
    // Remove group from the groups list
    setGroups(prev => prev.filter(g => g !== groupName))
    
    // Remove group from all contacts
    setContacts(prev => prev.map(c => ({
      ...c,
      groups: (c.groups || []).filter(g => g !== groupName)
    })))
  }

  function renameGroup(oldName, newName) {
    if (!newName || newName === oldName) return
    if (groups.includes(newName)) {
      alert(`Group "${newName}" already exists!`)
      return
    }
    setGroups(prev => prev.map(g => g === oldName ? newName : g))
    // Update group name in all contacts
    setContacts(prev => prev.map(c => ({
      ...c,
      groups: (c.groups || []).map(g => g === oldName ? newName : g)
    })))
    // Update filter if we're on the renamed group
    if (activeFilter === oldName) {
      setActiveFilter(newName)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>Contacts App</h1>
          <ThemeToggle />
        </div>
      </header>
      <main className="main-content">
        <SearchBar value={query} onChange={setQuery} />
        <AddContact onAdd={addContact} groups={groups} />
        <ImportContacts onImport={importContacts} />
        <FilterBar 
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          groups={groups}
          onManageGroups={() => setShowGroupManager(true)}
          contactCounts={{
            all: contacts.length,
            favorites: contacts.filter(c => c.isFavorite).length,
            groups: groups.reduce((acc, g) => {
              acc[g] = contacts.filter(c => c.groups && c.groups.includes(g)).length
              return acc
            }, {})
          }}
        />
        {showGroupManager && (
          <GroupManager
            groups={groups}
            onAddGroup={addGroup}
            onDeleteGroup={deleteGroup}
            onRenameGroup={renameGroup}
            onClose={() => setShowGroupManager(false)}
          />
        )}
        <ContactList 
          contacts={filtered} 
          onDelete={deleteContact} 
          onEdit={editContact}
          onToggleFavorite={toggleFavorite}
          onUpdateGroups={updateContactGroups}
          groups={groups}
        />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}
