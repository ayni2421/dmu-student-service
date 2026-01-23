# DMU Service Hub - Roles, Permissions & Workflows

## 🏗️ System Overview

The DMU Service Hub implements a comprehensive role-based access control system with integrated multi-role workflows and automated payment processing. Each role has specific permissions, responsibilities, and workflow participation.

## 👥 Role Structure & Permissions

### 🔥 SuperAdmin
**Full System Access + Work Distribution**

**Permissions:** `requests`, `payments`, `students`, `departments`, `notifications`, `system`, `assignments`, `users`

**Capabilities:**
- ✅ Complete system oversight and administration
- ✅ Work distribution and assignment to any staff member
- ✅ Process requests directly OR delegate to others
- ✅ Full payment management and verification
- ✅ User account management and role assignments
- ✅ System configuration and policy decisions

**Dashboard Work Center:**
- Distribute incoming requests to appropriate staff
- Monitor all system operations and staff performance
- Manage user accounts and role assignments
- Process high-priority or escalated requests

---

### 🛠️ Admin
**Full System Access (No Work Distribution)**

**Permissions:** `requests`, `payments`, `students`, `departments`, `notifications`, `system`

**Capabilities:**
- ✅ General request processing and approval
- ✅ System administration and configuration
- ✅ Payment oversight and management
- ✅ Student record management
- ✅ Cross-department coordination

**Dashboard Work Center:**
- Process and approve general requests
- Manage system settings and configurations
- Oversee payment processing and verification
- Monitor student records and profiles

---

### 📚 Registrar
**Academic Records Management**

**Permissions:** `requests`, `students`, `notifications`

**Responsibilities:**
- Academic records (transcripts, certificates, diplomas)
- Student verification and enrollment management
- Document preparation and issuance
- Academic compliance and standards

**Workflow Participation:**
- **Transcript Workflow**: Academic verification → Document preparation
- **Diploma Workflow**: Graduation verification → Document preparation
- **Certificate Workflow**: Academic verification → Document preparation

**Dashboard Work Center:**
- Process transcript and certificate requests
- Verify and update student academic records
- Handle enrollment and graduation documentation
- Manage student profile completeness

---

### 💰 Finance Officer
**Payment Processing & Verification**

**Permissions:** `payments`, `notifications`

**Responsibilities:**
- Payment verification and approval
- Fee management and financial reporting
- Revenue tracking and financial analytics
- Payment support and issue resolution

**Workflow Participation:**
- **Payment Processing**: Verify payments → Generate pickup IDs
- **Fee Management**: Set fees for request types
- **Financial Oversight**: Monitor payment workflows

**Dashboard Work Center:**
- Verify and approve payment submissions
- Set fees for various request types
- Generate financial reports and statements
- Handle payment-related inquiries

---

### 🏢 Department Head
**Department-Specific Management**

**Permissions:** `requests`, `notifications`, `departments`

**Responsibilities:**
- Department-specific request approval
- Policy management and academic oversight
- Faculty coordination and resource management
- Departmental administrative tasks

**Workflow Participation:**
- **Diploma Workflow**: Department approval and verification
- **Department Requests**: Specialized departmental approvals

**Dashboard Work Center:**
- Approve department-specific requests
- Manage department settings and policies
- Oversee student academic progress
- Handle departmental administrative tasks

---

### 🎓 Student Affairs
**Student Services & Support**

**Permissions:** `requests`, `notifications`, `students`

**Responsibilities:**
- Student service and support requests
- Student welfare and counseling
- Activity coordination and student advocacy
- Comprehensive student profile management

**Workflow Participation:**
- **Student Services**: Non-academic request processing
- **Support Workflows**: Student welfare and service requests

**Dashboard Work Center:**
- Process student service requests
- Manage student profiles and records
- Handle student welfare and support issues
- Coordinate student activities and services

---

### 💻 IT Support
**Technical System Management**

**Permissions:** `notifications`, `system`

**Responsibilities:**
- System monitoring and technical support
- Infrastructure maintenance and security
- Alert response and troubleshooting

---

### 👥 HR Staff
**Human Resources Management**

**Permissions:** `notifications`, `students`

**Responsibilities:**
- Employment records and verification
- HR communications and database management
- Policy compliance and staff coordination

---

## 🔄 Multi-Role Workflow System

### Workflow Examples

#### 📄 Transcript Request Flow
```
Student Submits → Registrar (Academic Review) → Finance Officer (Payment) → Registrar (Document Prep) → Ready for Pickup
```

#### 🎓 Diploma Request Flow
```
Student Submits → Registrar (Graduation Check) → Department Head (Approval) → Finance Officer (Payment) → Registrar (Document Prep) → Ready for Pickup
```

#### 📜 Certificate Request Flow
```
Student Submits → Registrar (Academic Review) → Finance Officer (Payment) → Registrar (Document Prep) → Ready for Pickup
```

### Workflow Features
- **Sequential Processing**: Automatic routing through required roles
- **Visual Progress Tracking**: Real-time progress bars and status indicators
- **Automatic Assignment**: Smart routing based on request type and role availability
- **Complete Audit Trail**: Full history of processing steps and decisions
- **Workflow Advancement**: Staff can advance requests to next role in sequence

## 💳 Integrated Payment Processing

### Payment Workflow Integration

1. **Request Approval**: Staff approves request and sets payment requirement
2. **Automatic Routing**: System routes to Finance Officer automatically
3. **Payment Verification**: Finance Officer verifies payment submission
4. **Pickup ID Generation**: System generates unique pickup ID (Format: `DMU-YYMMDD-XXXX`)
5. **Document Preparation**: Registrar receives notification to prepare documents
6. **Student Notification**: Student receives pickup ID for document collection

### Finance Officer Payment Interface
```
🏦 Finance Officer Payment Verification
Payment Amount: 150.00 ETB
Student: John Doe
Request: Official Transcript
[✅ Verify Payment] [❌ Reject Payment]
Verification Notes: [Optional notes...]
```

### Pickup ID System
- **Format**: `DMU-YYMMDD-XXXX` (Institution-Date-RequestID)
- **Example**: `DMU-241223-0045` (Request #45 on December 23, 2024)
- **Usage**: Student uses ID to collect prepared documents

## 🔒 Security & Access Control

### Data Filtering by Role
Each role sees only relevant data:

- **Superadmin/Admin**: All requests and data
- **Registrar**: Academic requests + assigned requests
- **Finance Officer**: Payment-related requests + assigned requests
- **Department Head**: Department approval requests + assigned requests
- **Student Affairs**: Student service requests + assigned requests
- **Other Roles**: Only requests assigned to them

### Permission Guards
```javascript
// Backend middleware examples
canManageRequests: ['superadmin', 'admin', 'registrar', 'department_head', 'student_affairs']
canApprovePayments: ['superadmin', 'admin', 'finance_officer']
canManageStudents: ['superadmin', 'admin', 'registrar', 'student_affairs', 'hr_staff']
canShareWork: ['superadmin'] // Only superadmin can distribute work
```

## 📊 Dashboard Integration

### Role-Specific Dashboards
Each role has a customized dashboard showing:
- **Work Center**: Role-specific tasks and responsibilities
- **Real-time Counts**: Current workload and pending items
- **Progress Tracking**: Workflow status and completion metrics
- **Quick Actions**: Role-appropriate action buttons and links

### Workflow Visualization
- **Progress Bars**: Visual indication of workflow completion
- **Step Indicators**: Current role and next steps in workflow
- **Status Badges**: Color-coded status indicators
- **Role Highlighting**: Current role highlighted in workflow display

## 🎯 Benefits of Integrated System

1. **Clear Role Separation**: Each role has distinct permissions and responsibilities
2. **Automated Workflows**: Requests flow automatically through required roles
3. **Secure Access Control**: Role-based data filtering and permission enforcement
4. **Efficient Processing**: Streamlined workflows reduce processing time
5. **Complete Transparency**: Full audit trail and progress tracking
6. **Flexible Management**: Superadmin can distribute work and handle escalations
7. **Integrated Payments**: Seamless payment processing within workflows
8. **Professional Document Management**: Organized pickup system with unique IDs

This comprehensive system ensures that each role has the appropriate access, responsibilities, and workflow participation needed to efficiently process student requests while maintaining security and accountability.