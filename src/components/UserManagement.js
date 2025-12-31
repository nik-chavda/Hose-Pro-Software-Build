import React, { useState, useEffect } from 'react';
import { UserService, PasswordService, DBService } from '../services';
import { useUser } from '../context/UserContext';
import { USER_ROLES, STORAGE_KEYS, VALIDATION_MESSAGES, SUCCESS_MESSAGES } from '../constants';
import './UserManagement.css';

const UserManagement = () => {
  const currentUser = useUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);


  const [userData, setUserData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    role: USER_ROLES.DESIGNER
  });

  const [showPassword, setShowPassword] = useState(false);
  const [passwordCopied, setPasswordCopied] = useState(false);

  const userService = new UserService();
  const passwordService = new PasswordService();

  const generatePassword = () => {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';

    // Ensure at least one of each type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
    password += '0123456789'[Math.floor(Math.random() * 10)];
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)];

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle the password
    password = password.split('').sort(() => Math.random() - 0.5).join('');

    setUserData(prev => ({ ...prev, password }));
    setShowPassword(true);
    return password;
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(userData.password);
      setPasswordCopied(true);
      setTimeout(() => setPasswordCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy password:', err);
      alert('Failed to copy password to clipboard');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await DBService.getAllUsers();
      setUsers(data || []);
    } catch (err) {
      setError('Failed to load users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserInputChange = (field, value) => {
    setUserData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddUser = async (e) => {
    e.preventDefault();

    // Validation
    if (!userData.username || !userData.password) {
      setError('Username and password are required');
      return;
    }

    // Validate password strength
    const passwordValidation = passwordService.validatePasswordStrength(userData.password);
    if (!passwordValidation.isValid) {
      setError('Password does not meet requirements:\n' + passwordValidation.errors.join('\n'));
      return;
    }

    try {
      setLoading(true);

      // Check if username already exists
      const existingUser = await DBService.getUserByUsername(userData.username);
      if (existingUser) {
        setError('Username already exists');
        return;
      }

      // Hash the password
      const hashedPassword = await passwordService.hashPassword(userData.password);
      const plainPassword = userData.password; // Keep for display to admin

      const newUser = {
        username: userData.username,
        password: hashedPassword,
        name: userData.name || userData.username,
        email: userData.email || '',
        role: userData.role,
        isActive: true,
        createdBy: currentUser?.id
      };

      // Create user in database
      await DBService.createUser(newUser);
      await loadUsers(); // Reload users from database
      resetUserForm();
      setError(null);

      alert(`User created successfully!

Username: ${userData.username}
Password: ${plainPassword}

Make sure to save these credentials. The password is now securely hashed.`);
    } catch (err) {
      setError('Failed to add user');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const updateData = {
        name: userData.name,
        email: userData.email,
        role: userData.role
      };

      // Only update password if provided
      if (userData.password) {
        const hashedPassword = await passwordService.hashPassword(userData.password);
        updateData.password = hashedPassword;
      }

      await DBService.updateUser(editingUser.id, updateData);
      await loadUsers();
      resetUserForm();
      setError(null);
    } catch (err) {
      setError('Failed to update user');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        setLoading(true);
        await DBService.deleteUser(id);
        await loadUsers();
        setError(null);
      } catch (err) {
        setError('Failed to delete user');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserData({
      username: user.username,
      password: '', // Don't show existing password
      name: user.name,
      email: user.email || '',
      role: user.role
    });
    setShowUserForm(true);
  };

  const resetUserForm = () => {
    setUserData({
      username: '',
      password: '',
      name: '',
      email: '',
      role: 'DESIGNER'
    });
    setEditingUser(null);
    setShowUserForm(false);
    setShowPassword(false);
    setPasswordCopied(false);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'SUPER_ADMIN': return '#9c27b0';
      case 'ADMIN': return '#f44336';
      case 'DESIGNER': return '#4a90e2';
      case 'COLLABORATOR': return '#4CAF50';
      default: return '#607D8B';
    }
  };

  return (
    <div className="user-management">
      <h2>User Management</h2>

      {error && <div className="error-message">{error}</div>}

      {/* User Management Section */}
      <div className="users-section">
        <div className="section-header">
          <h3>User Management</h3>
          <button onClick={() => setShowUserForm(true)}>Add User</button>
        </div>

        {showUserForm && (
          <div className="form-container">
            <h4>{editingUser ? 'Edit User' : 'Add New User'}</h4>
            <form onSubmit={editingUser ? handleUpdateUser : handleAddUser}>
              <div className="form-group">
                <label>Username: *</label>
                <input
                  type="text"
                  value={userData.username}
                  onChange={(e) => handleUserInputChange('username', e.target.value)}
                  placeholder="Enter username"
                  required
                  disabled={editingUser} // Can't change username when editing
                />
                {editingUser && (
                  <small style={{ color: '#666', fontSize: '12px' }}>Username cannot be changed</small>
                )}
              </div>

              <div className="form-group">
                <label>Password: *</label>
                <div className="password-field-container">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={userData.password}
                    onChange={(e) => handleUserInputChange('password', e.target.value)}
                    placeholder="Enter password"
                    required={!editingUser}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="btn-toggle-password"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                <div className="password-actions">
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="btn-generate-password"
                  >
                    🔑 Auto Generate
                  </button>
                  {userData.password && (
                    <button
                      type="button"
                      onClick={copyPassword}
                      className="btn-copy-password"
                    >
                      {passwordCopied ? '✓ Copied!' : '📋 Copy'}
                    </button>
                  )}
                </div>
                {editingUser && (
                  <small style={{ color: '#666', fontSize: '12px' }}>Leave blank to keep existing password</small>
                )}
              </div>

              <div className="form-group">
                <label>Display Name:</label>
                <input
                  type="text"
                  value={userData.name}
                  onChange={(e) => handleUserInputChange('name', e.target.value)}
                  placeholder="Full name (optional)"
                />
              </div>

              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={userData.email}
                  onChange={(e) => handleUserInputChange('email', e.target.value)}
                  placeholder="user@example.com (optional)"
                />
              </div>

              <div className="form-group">
                <label>Role: *</label>
                <select
                  value={userData.role}
                  onChange={(e) => handleUserInputChange('role', e.target.value)}
                >
                  <option value="ADMIN">Admin</option>
                  <option value="DESIGNER">Designer</option>
                  <option value="COLLABORATOR">Collaborator</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : (editingUser ? 'Update' : 'Add User')}
                </button>
                <button type="button" onClick={resetUserForm} disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Password</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.name || user.username}</td>
                  <td>@{user.username}</td>
                  <td>{user.email || '-'}</td>
                  <td>
                    <span className="role-badge" style={{
                      backgroundColor: getRoleColor(user.role),
                      padding: '4px 10px',
                      borderRadius: '12px',
                      color: 'white',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      display: 'inline-block'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: '#999', fontSize: '14px' }}>••••••••</span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button onClick={() => handleEditUser(user)} className="btn-edit">Edit</button>
                      <button onClick={() => handleDeleteUser(user.id)} className="btn-delete-user">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;