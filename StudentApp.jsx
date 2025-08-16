import React, { useState, useEffect } from 'react';

// Main Student Management Component
const StudentManagementApp = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'info' });
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    course: '',
    status: 'Active'
  });

  // Constants
  const courses = [
    'Computer Science', 'Business Administration', 'Engineering', 
    'Medicine', 'Arts & Design', 'Psychology', 'Mathematics', 
    'Physics', 'Chemistry', 'Biology'
  ];

  const statusOptions = ['Active', 'Inactive', 'Graduated', 'On Leave'];

  // Transform API data to student format
  const transformToStudents = (users) => {
    return users.map((user, index) => ({
      id: `STU${String(user.id).padStart(4, '0')}`,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      course: courses[index % courses.length],
      status: statusOptions[index % statusOptions.length],
      age: user.age,
      phone: user.phone,
      address: `${user.address.city}, ${user.address.state}`
    }));
  };

  // Fetch students data
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const response = await fetch('https://dummyjson.com/users');
        const data = await response.json();
        const transformedStudents = transformToStudents(data.users);
        setStudents(transformedStudents);
        setFilteredStudents(transformedStudents);
      } catch (error) {
        console.error('Error fetching students:', error);
        showNotification('Error loading student data. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Filter students based on search
  useEffect(() => {
    const filtered = students.filter(student => 
      student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(filtered);
  }, [searchTerm, students]);

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: 'info' });
    }, 5000);
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStudent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Generate phone number
  const generatePhoneNumber = () => {
    const areaCode = Math.floor(Math.random() * 900) + 100;
    const exchangeCode = Math.floor(Math.random() * 900) + 100;
    const number = Math.floor(Math.random() * 9000) + 1000;
    return `+1 ${areaCode}-${exchangeCode}-${number}`;
  };

  // Add new student
  const handleAddStudent = (e) => {
    e.preventDefault();
    
    if (!newStudent.firstName || !newStudent.lastName || !newStudent.email || !newStudent.course) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newStudent.email)) {
      showNotification('Please enter a valid email address', 'error');
      return;
    }

    // Check if email already exists
    const emailExists = students.some(student => 
      student.email.toLowerCase() === newStudent.email.toLowerCase()
    );
    if (emailExists) {
      showNotification('A student with this email already exists', 'error');
      return;
    }

    const studentToAdd = {
      ...newStudent,
      id: `STU${String(students.length + 1).padStart(4, '0')}`,
      age: Math.floor(Math.random() * 10) + 18,
      phone: generatePhoneNumber(),
      address: 'Local Address'
    };

    setStudents(prev => [studentToAdd, ...prev]);
    setNewStudent({
      firstName: '',
      lastName: '',
      email: '',
      course: '',
      status: 'Active'
    });
    showNotification('Student added successfully!', 'success');
    setActiveTab('students');
  };

  // Clear form
  const clearForm = () => {
    setNewStudent({
      firstName: '',
      lastName: '',
      email: '',
      course: '',
      status: 'Active'
    });
  };

  // Get status badge class
  const getStatusBadge = (status) => {
    const badges = {
      'Active': 'bg-success',
      'Inactive': 'bg-secondary',
      'Graduated': 'bg-primary',
      'On Leave': 'bg-warning text-dark'
    };
    return badges[status] || 'bg-secondary';
  };

  return (
    <div className="min-vh-100" style={{backgroundColor: '#f8f9fa'}}>
      {/* Notification */}
      {notification.show && (
        <div 
          className={`alert alert-${notification.type === 'error' ? 'danger' : notification.type === 'success' ? 'success' : 'info'} alert-dismissible fade show position-fixed`}
          style={{
            top: '20px',
            right: '20px',
            zIndex: 9999,
            minWidth: '300px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}
        >
          {notification.message}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setNotification({ show: false, message: '', type: 'info' })}
          ></button>
        </div>
      )}

      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow">
        <div className="container">
          <span className="navbar-brand fw-bold fs-3">
            🎓 EduManage Pro
          </span>
          <div className="navbar-nav flex-row gap-3">
            <button 
              className={`nav-link btn btn-link text-decoration-none ${activeTab === 'dashboard' ? 'text-white fw-bold' : 'text-light'}`}
              onClick={() => setActiveTab('dashboard')}
            >
              📊 Dashboard
            </button>
            <button 
              className={`nav-link btn btn-link text-decoration-none ${activeTab === 'students' ? 'text-white fw-bold' : 'text-light'}`}
              onClick={() => setActiveTab('students')}
            >
              👥 Students
            </button>
            <button 
              className={`nav-link btn btn-link text-decoration-none ${activeTab === 'add' ? 'text-white fw-bold' : 'text-light'}`}
              onClick={() => setActiveTab('add')}
            >
              ➕ Add Student
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container my-5">
        
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="row g-4">
            <div className="col-12">
              <div className="card border-0 shadow-lg bg-gradient text-white" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <div className="card-body p-5 text-center">
                  <h1 className="display-4 fw-bold mb-3">Welcome to Student Portal</h1>
                  <p className="lead fs-5">Manage your students efficiently with our comprehensive system</p>
                </div>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100 hover-card">
                <div className="card-body text-center p-4">
                  <div className="display-1 text-primary mb-3">👨‍🎓</div>
                  <h3 className="card-title text-primary fw-bold">{students.length}</h3>
                  <p className="card-text text-muted">Total Students</p>
                </div>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100 hover-card">
                <div className="card-body text-center p-4">
                  <div className="display-1 text-success mb-3">✅</div>
                  <h3 className="card-title text-success fw-bold">
                    {students.filter(s => s.status === 'Active').length}
                  </h3>
                  <p className="card-text text-muted">Active Students</p>
                </div>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100 hover-card">
                <div className="card-body text-center p-4">
                  <div className="display-1 text-info mb-3">📚</div>
                  <h3 className="card-title text-info fw-bold">
                    {new Set(students.map(s => s.course)).size}
                  </h3>
                  <p className="card-text text-muted">Courses Available</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Students List Tab */}
        {activeTab === 'students' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="text-dark fw-bold">Students Directory</h2>
              <div className="col-md-4">
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">🔍</span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading student data...</p>
              </div>
            ) : (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th scope="col" className="px-4 py-3">Student ID</th>
                          <th scope="col" className="py-3">Name</th>
                          <th scope="col" className="py-3">Email</th>
                          <th scope="col" className="py-3">Course</th>
                          <th scope="col" className="py-3">Status</th>
                          <th scope="col" className="py-3">Contact</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.map((student) => (
                          <tr key={student.id} className="align-middle">
                            <td className="px-4 py-3">
                              <span className="badge bg-light text-dark fw-bold">{student.id}</span>
                            </td>
                            <td className="py-3">
                              <div className="d-flex align-items-center">
                                <div 
                                  className="avatar-circle bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" 
                                  style={{width: '40px', height: '40px', fontSize: '14px', fontWeight: 'bold'}}
                                >
                                  {student.firstName[0]}{student.lastName[0]}
                                </div>
                                <div>
                                  <div className="fw-semibold">{student.firstName} {student.lastName}</div>
                                  <small className="text-muted">Age: {student.age}</small>
                                </div>
                              </div>
                            </td>
                            <td className="py-3">
                              <span className="text-primary">{student.email}</span>
                            </td>
                            <td className="py-3">
                              <span className="fw-medium">{student.course}</span>
                            </td>
                            <td className="py-3">
                              <span className={`badge ${getStatusBadge(student.status)} px-3 py-2`}>
                                {student.status}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="small">
                                <div>{student.phone}</div>
                                <div className="text-muted">{student.address}</div>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {filteredStudents.length === 0 && !loading && (
                    <div className="text-center py-5">
                      <div className="display-1 text-muted mb-3">📝</div>
                      <h4 className="text-muted">No students found</h4>
                      <p className="text-muted">Try adjusting your search criteria</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add Student Tab */}
        {activeTab === 'add' && (
          <div>
            <h2 className="text-dark fw-bold mb-4">Add New Student</h2>
            <div className="row justify-content-center">
              <div className="col-lg-8">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-primary text-white">
                    <h5 className="card-title mb-0">Student Information</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="firstName" className="form-label fw-semibold">
                          First Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-lg"
                          id="firstName"
                          name="firstName"
                          value={newStudent.firstName}
                          onChange={handleInputChange}
                          placeholder="Enter first name"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="lastName" className="form-label fw-semibold">
                          Last Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-lg"
                          id="lastName"
                          name="lastName"
                          value={newStudent.lastName}
                          onChange={handleInputChange}
                          placeholder="Enter last name"
                          required
                        />
                      </div>
                      <div className="col-12">
                        <label htmlFor="email" className="form-label fw-semibold">
                          Email Address <span className="text-danger">*</span>
                        </label>
                        <input
                          type="email"
                          className="form-control form-control-lg"
                          id="email"
                          name="email"
                          value={newStudent.email}
                          onChange={handleInputChange}
                          placeholder="Enter email address"
                          required
                        />
                      </div>
                      <div className="col-md-8">
                        <label htmlFor="course" className="form-label fw-semibold">
                          Course <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select form-select-lg"
                          id="course"
                          name="course"
                          value={newStudent.course}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select a course</option>
                          {courses.map(course => (
                            <option key={course} value={course}>{course}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="status" className="form-label fw-semibold">Status</label>
                        <select
                          className="form-select form-select-lg"
                          id="status"
                          name="status"
                          value={newStudent.status}
                          onChange={handleInputChange}
                        >
                          {statusOptions.map(status => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="d-grid gap-2 d-md-flex justify-content-md-end mt-4">
                      <button 
                        type="button" 
                        className="btn btn-outline-secondary btn-lg px-4" 
                        onClick={clearForm}
                      >
                        Clear Form
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-primary btn-lg px-4" 
                        onClick={handleAddStudent}
                      >
                        Add Student
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .table th {
          border-bottom: 2px solid #dee2e6;
          font-weight: 600;
        }
        
        .table-hover tbody tr:hover {
          background-color: rgba(0, 123, 255, 0.05);
          transition: background-color 0.2s ease;
        }
        
        .hover-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
        }
        
        .btn {
          transition: all 0.2s ease;
        }
        
        .btn:hover {
          transform: translateY(-1px);
        }
        
        .form-control:focus, .form-select:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.1);
        }
        
        .avatar-circle {
          font-size: 14px;
          font-weight: bold;
        }
        
        .nav-link:hover {
          transform: translateY(-1px);
          background-color: rgba(255, 255, 255, 0.1);
        }
        
        .bg-gradient {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
        }

        .nav-link.text-white {
          background-color: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

export default StudentManagementApp;