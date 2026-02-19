// For Professors

exports.newProjectRequestTemplate = (student, project) => `
<h2>New Project Request</h2>
<p>${student.name} requested your project:</p>
<b>${project.title}</b>
`;

exports.professorVerifiedTemplate = () => `
<h2>Professor Verified</h2>
<p>You have been verified by the Admin. Now you can add projects.</p>
`;

// For Students

exports.projectApprovedTemplate = (project) => `
<h2>Project Approved</h2>
<p>You have been approved for:</p>
<b>${project.title}</b>
`;

exports.projectRejectedTemplate = (project) => `
<h2>Project Rejected</h2>
<p>Your request has been rejected for:</p>
<b>${project.title}</b>
`;

exports.studentVerifiedTemplate = () => `
<h2>Student Verified</h2>
<p>You have been verified by the Admin. Now you can put request for any project.</p>
`;

exports.announcementTemplate = (project) => `
<h2>New Announcement</h2>
<p>A new announcemnt has been created by Professor in Project- ${project.title}</p>
`

exports.projectDoneTemplate = (project) => `
<h2>Project is Completed</h2>
<p>Professor has marked the Project- ${project.name} as Completed.</p>
`

// For Admin

exports.studentVerificationTemplate = (student) => `
<h2>New Student Pending Approval</h2>
<p>${student.name} (${student.email}) is waiting for verification.</p>
`;

exports.professorVerificatonTemplate = (professor) => `
<h2>New Professor Pending Approval</h2>
<p>${professor.name} (${professor.email}) is waiting for verification.</p>
`;

exports.roleChangeTemplate = (user) => `
<h2>Role Change Request</h2>
<p>${user.name} (${user.email}) has requested for role change and waiting for verification.</p>
`

//For Student and Professor 

exports.roleChangeAccepted = () =>`
<h2>Role Change Request Accepted</h2>
<p>Your role change request has been accepted. Kindly Login again.</p>
`

exports.roleChangeRejected = () =>`
<h2>Role Change Request Rejected</h2>
<p>Your role change request has been Rejected. Please give proper reasons for role change.</p>
`
