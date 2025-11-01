import React, { useState } from 'react';
import { CheckCircle, Info, Trash2, Eye, EyeOff, Lock, UserPlus, LogIn, XCircle } from 'lucide-react';


// Simulated bcrypt hash function (for demo purposes) - Deterministic version
const bcryptHashDeterministic = (password, saltRounds = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./';
  let hash = `$2a$${saltRounds}$`;
  
  // Generate deterministic salt based on password
  let seed = 12345;
  for (let i = 0; i < password.length; i++) {
    seed += password.charCodeAt(i) * (i + 1);
  }
  
  for (let i = 0; i < 22; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    hash += chars.charAt(seed % chars.length);
  }
  
  for (let i = 0; i < 31; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    hash += chars.charAt(seed % chars.length);
  }
  
  return hash;
};


// Fixed bcrypt compare function - now uses the same deterministic logic
const bcryptCompare = (password, hash) => {
  // Simply compare the deterministic hash of the password with the stored hash
  return bcryptHashDeterministic(password) === hash;
};


const BcryptDemo = () => {
  const [activeTab, setActiveTab] = useState('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loginStatus, setLoginStatus] = useState(null);
  const [comparisonSteps, setComparisonSteps] = useState([]);
  const [showHashes, setShowHashes] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);


  const calculatePasswordStrength = (pass) => {
    let strength = 0;
    if (pass.length >= 8) strength += 25;
    if (pass.length >= 12) strength += 25;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) strength += 25;
    if (/\d/.test(pass)) strength += 15;
    if (/[^a-zA-Z\d]/.test(pass)) strength += 10;
    return Math.min(strength, 100);
  };


  const handlePasswordChange = (e) => {
    const pass = e.target.value;
    setPassword(pass);
    if (activeTab === 'register') {
      setPasswordStrength(calculatePasswordStrength(pass));
    }
  };


  const handleRegister = () => {
    setError('');
    setSuccess(false);


    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }


    if (users.some(u => u.username === username)) {
      setError('Username already exists');
      return;
    }


    if (users.length >= 10) {
      setError('Maximum 10 users reached. Clear data to add more.');
      return;
    }


    const hashedPassword = bcryptHashDeterministic(password);
    const newUser = {
      id: Date.now(),
      username: username.trim(),
      hashedPassword
    };


    setUsers([...users, newUser]);
    setSuccess(true);
    
    setUsername('');
    setPassword('');
    setPasswordStrength(0);


    setTimeout(() => setSuccess(false), 3000);
  };


  const handleLogin = () => {
    setError('');
    setLoginStatus(null);
    setComparisonSteps([]);


    if (!username.trim()) {
      setError('Username is required');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }


    // Find user
    const user = users.find(u => u.username === username);
    
    if (!user) {
      setError('User not found');
      setLoginStatus('error');
      return;
    }


    // Show comparison process step by step
    const steps = [];
    steps.push({
      step: 1,
      title: 'Step 1: Retrieve stored hash',
      description: `Retrieved hashed password from database for user "${username}"`,
      hash: user.hashedPassword
    });


    const loginHash = bcryptHashDeterministic(password);
    steps.push({
      step: 2,
      title: 'Step 2: Hash login password',
      description: 'The entered password is hashed using the same algorithm and salt',
      hash: loginHash
    });


    const isMatch = bcryptCompare(password, user.hashedPassword);
    
    steps.push({
      step: 3,
      title: 'Step 3: Compare hashes',
      description: isMatch 
        ? '✅ Hashes match! The passwords are identical.' 
        : '❌ Hashes do not match! The passwords are different.',
      match: isMatch
    });


    setComparisonSteps(steps);
    setLoginStatus(isMatch ? 'success' : 'error');


    setTimeout(() => {
      setUsername('');
      setPassword('');
      setComparisonSteps([]);
      setLoginStatus(null);
    }, 8000);
  };


  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      activeTab === 'register' ? handleRegister() : handleLogin();
    }
  };


  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all registered users?')) {
      setUsers([]);
      setShowHashes({});
      setComparisonSteps([]);
      setLoginStatus(null);
    }
  };


  const toggleHashVisibility = (userId) => {
    setShowHashes(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };


  const getStrengthColor = () => {
    if (passwordStrength < 40) return '#f44336';
    if (passwordStrength < 70) return '#ff9800';
    return '#4CAF50';
  };


  const getStrengthText = () => {
    if (passwordStrength < 40) return 'Weak';
    if (passwordStrength < 70) return 'Medium';
    return 'Strong';
  };


  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{
          fontSize: '32px',
          color: '#333',
          marginBottom: '10px',
          fontWeight: 'bold'
        }}>
          🔐 Bcrypt.js Password Hashing Demo
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#666',
          maxWidth: '600px',
          margin: '0 auto',
          lineHeight: '1.6'
        }}>
          This demo shows how passwords are hashed using bcrypt.js and how login authentication compares hashes securely.
        </p>
      </div>


      {/* Info Box */}
      <div style={{
        maxWidth: '600px',
        margin: '0 auto 30px',
        backgroundColor: '#e3f2fd',
        padding: '15px 20px',
        borderRadius: '8px',
        display: 'flex',
        gap: '10px',
        alignItems: 'start'
      }}>
        <Info size={20} color="#1976d2" style={{ flexShrink: 0, marginTop: '2px' }} />
        <p style={{
          fontSize: '14px',
          color: '#1565c0',
          margin: 0,
          lineHeight: '1.5'
        }}>
          <strong>Why Hashing Matters:</strong> Hashing converts passwords into unreadable strings using a one-way algorithm. 
          During login, your entered password is hashed and compared with the stored hash — your actual password is never stored!
        </p>
      </div>


      {/* Main Card */}
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '25px',
          borderBottom: '2px solid #f0f0f0'
        }}>
          <button
            onClick={() => {
              setActiveTab('register');
              setError('');
              setLoginStatus(null);
              setComparisonSteps([]);
            }}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'register' ? '3px solid #4CAF50' : '3px solid transparent',
              color: activeTab === 'register' ? '#4CAF50' : '#999',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '-2px',
              transition: 'all 0.2s'
            }}
          >
            <UserPlus size={18} />
            Register
          </button>
          <button
            onClick={() => {
              setActiveTab('login');
              setError('');
              setSuccess(false);
              setPasswordStrength(0);
            }}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'login' ? '3px solid #2196F3' : '3px solid transparent',
              color: activeTab === 'login' ? '#2196F3' : '#999',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '-2px',
              transition: 'all 0.2s'
            }}
          >
            <LogIn size={18} />
            Login
          </button>
        </div>


        <h2 style={{
          fontSize: '24px',
          color: '#333',
          marginBottom: '20px',
          fontWeight: 'bold'
        }}>
          {activeTab === 'register' ? 'Register New User' : 'Login to Account'}
        </h2>


        <div>
          {/* Username Field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              color: '#555',
              fontWeight: '500'
            }}>
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter username"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>


          {/* Password Field */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              color: '#555',
              fontWeight: '500'
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={handlePasswordChange}
              onKeyPress={handleKeyPress}
              placeholder="Enter password"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>


          {/* Password Strength Indicator - Only for Register */}
          {activeTab === 'register' && password && (
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '5px',
                fontSize: '12px'
              }}>
                <span style={{ color: '#666' }}>Password Strength:</span>
                <span style={{ color: getStrengthColor(), fontWeight: '500' }}>
                  {getStrengthText()}
                </span>
              </div>
              <div style={{
                height: '6px',
                backgroundColor: '#eee',
                borderRadius: '3px',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${passwordStrength}%`,
                  backgroundColor: getStrengthColor(),
                  transition: 'all 0.3s ease'
                }}></div>
              </div>
            </div>
          )}


          {/* Error Message */}
          {error && (
            <div style={{
              color: '#f44336',
              fontSize: '14px',
              marginBottom: '15px',
              padding: '10px',
              backgroundColor: '#ffebee',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <XCircle size={16} />
              {error}
            </div>
          )}


          {/* Success Message - Register */}
          {success && activeTab === 'register' && (
            <div style={{
              color: '#4CAF50',
              fontSize: '14px',
              marginBottom: '15px',
              padding: '10px',
              backgroundColor: '#e8f5e9',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle size={16} />
              User registered successfully!
            </div>
          )}


          {/* Login Success/Failure */}
          {loginStatus && activeTab === 'login' && (
            <div style={{
              color: loginStatus === 'success' ? '#4CAF50' : '#f44336',
              fontSize: '14px',
              marginBottom: '15px',
              padding: '10px',
              backgroundColor: loginStatus === 'success' ? '#e8f5e9' : '#ffebee',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {loginStatus === 'success' ? <CheckCircle size={16} /> : <XCircle size={16} />}
              {loginStatus === 'success' ? 'Login successful!' : 'Login failed! Incorrect password.'}
            </div>
          )}


          {/* Action Button */}
          <button
            onClick={activeTab === 'register' ? handleRegister : handleLogin}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: activeTab === 'register' ? '#4CAF50' : '#2196F3',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = activeTab === 'register' ? '#45a049' : '#1976D2'}
            onMouseOut={(e) => e.target.style.backgroundColor = activeTab === 'register' ? '#4CAF50' : '#2196F3'}
          >
            {activeTab === 'register' ? (
              <>
                <UserPlus size={18} />
                Register
              </>
            ) : (
              <>
                <LogIn size={18} />
                Login
              </>
            )}
          </button>
        </div>


        {/* Comparison Steps - Login Only */}
        {comparisonSteps.length > 0 && activeTab === 'login' && (
          <div style={{ marginTop: '25px' }}>
            <h3 style={{
              fontSize: '18px',
              color: '#333',
              marginBottom: '15px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Lock size={18} />
              Hash Comparison Process
            </h3>
            {comparisonSteps.map((step, index) => (
              <div key={index} style={{
                marginBottom: '15px',
                padding: '15px',
                backgroundColor: '#f9f9f9',
                borderRadius: '8px',
                borderLeft: `4px solid ${step.match !== undefined ? (step.match ? '#4CAF50' : '#f44336') : '#2196F3'}`
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: 'bold',
                  color: '#333',
                  marginBottom: '5px'
                }}>
                  {step.title}
                </div>
                <div style={{
                  fontSize: '13px',
                  color: '#666',
                  marginBottom: step.hash ? '10px' : '0'
                }}>
                  {step.description}
                </div>
                {step.hash && (
                  <code style={{
                    display: 'block',
                    padding: '10px',
                    backgroundColor: '#eee',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all',
                    color: '#333'
                  }}>
                    {step.hash}
                  </code>
                )}
              </div>
            ))}
          </div>
        )}


        {/* Educational Note */}
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#f9f9f9',
          borderRadius: '8px',
          fontSize: '13px',
          color: '#666',
          lineHeight: '1.5',
          borderLeft: `4px solid ${activeTab === 'register' ? '#4CAF50' : '#2196F3'}`
        }}>
          <strong style={{ color: '#333' }}>
            {activeTab === 'register' ? '🔒 Security Note:' : '🔍 Login Note:'}
          </strong> {activeTab === 'register' 
            ? 'Your password is hashed before storage — meaning it can\'t be seen or recovered. The hash is a one-way transformation.'
            : 'During login, your password is hashed with the same algorithm and compared to the stored hash. The system never sees your original password!'}
        </div>
      </div>


      {/* Stored Users Section */}
      <div style={{
        maxWidth: '600px',
        margin: '40px auto 0',
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{
            fontSize: '20px',
            color: '#333',
            margin: 0,
            fontWeight: 'bold'
          }}>
            Stored Users ({users.length}/10)
          </h2>
          {users.length > 0 && (
            <button
              onClick={clearAllData}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                backgroundColor: '#f44336',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#d32f2f'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#f44336'}
            >
              <Trash2 size={16} />
              Clear All
            </button>
          )}
        </div>


        {users.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#999',
            fontSize: '15px'
          }}>
            No users registered yet. Register a user to get started!
          </div>
        ) : (
          <div>
            {users.map((user, index) => (
              <div key={user.id}>
                {index > 0 && (
                  <div style={{
                    height: '1px',
                    backgroundColor: '#eee',
                    margin: '15px 0'
                  }}></div>
                )}
                <div style={{ padding: '10px 0' }}>
                  <div style={{
                    fontWeight: 'bold',
                    fontSize: '16px',
                    color: '#333',
                    marginBottom: '8px'
                  }}>
                    {user.username}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: '#666',
                    marginBottom: '6px'
                  }}>
                    Hashed Password:
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <code style={{
                      flex: 1,
                      display: 'block',
                      padding: '10px',
                      backgroundColor: '#eee',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      wordBreak: 'break-all',
                      color: '#333'
                    }}>
                      {showHashes[user.id] ? user.hashedPassword : '•'.repeat(60)}
                    </code>
                    <button
                      onClick={() => toggleHashVisibility(user.id)}
                      style={{
                        padding: '8px',
                        backgroundColor: '#f5f5f5',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => e.target.style.backgroundColor = '#eee'}
                      onMouseOut={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                      title={showHashes[user.id] ? 'Hide hash' : 'Show hash'}
                    >
                      {showHashes[user.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};


export default BcryptDemo;
