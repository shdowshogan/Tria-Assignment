import React, { useState } from 'react'
import './GroupManager.css'

export default function GroupManager({ groups, onAddGroup, onDeleteGroup, onRenameGroup, onClose }) {
  const [newGroupName, setNewGroupName] = useState('')
  const [editingGroup, setEditingGroup] = useState(null)
  const [editName, setEditName] = useState('')

  function handleAdd() {
    if (newGroupName.trim()) {
      onAddGroup(newGroupName.trim())
      setNewGroupName('')
    }
  }

  function startEdit(group) {
    setEditingGroup(group)
    setEditName(group)
  }

  function handleRename() {
    if (editName.trim() && editName.trim() !== editingGroup) {
      onRenameGroup(editingGroup, editName.trim())
      setEditingGroup(null)
      setEditName('')
    } else if (editName.trim() === editingGroup) {
      // Just cancel if no change
      setEditingGroup(null)
      setEditName('')
    }
  }

  function handleDelete(group) {
    onDeleteGroup(group)
  }

  return (
    <div className="group-manager-overlay" onClick={onClose}>
      <div className="group-manager-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Groups</h2>
          <button className="close-btn" onClick={onClose}>❌</button>
        </div>

        <div className="modal-body">
          <div className="add-group-section">
            <input
              type="text"
              className="group-input"
              placeholder="New group name..."
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
            />
            <button className="add-group-btn" onClick={handleAdd}>
              <span>➕</span> Add Group
            </button>
          </div>

          <div className="groups-list">
            <h3>Existing Groups ({groups.length})</h3>
            {groups.length === 0 ? (
              <p className="no-groups">No groups yet. Create your first group above!</p>
            ) : (
              groups.map(group => (
                <div key={group} className="group-item">
                  {editingGroup === group ? (
                    <>
                      <input
                        type="text"
                        className="group-edit-input"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleRename()}
                        autoFocus
                      />
                      <button className="save-btn" onClick={handleRename}>✓</button>
                      <button className="cancel-btn" onClick={() => setEditingGroup(null)}>❌</button>
                    </>
                  ) : (
                    <>
                      <span className="group-icon">👥</span>
                      <span className="group-name">{group}</span>
                      <div className="group-actions">
                        <button className="edit-btn" onClick={() => startEdit(group)} title="Rename group">
                          ✏️
                        </button>
                        <button className="delete-btn" onClick={() => handleDelete(group)} title="Delete group">
                          🗑️
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
