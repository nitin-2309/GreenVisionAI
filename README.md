# 🌱 GreenVision AI
### AI-Powered Environmental Monitoring & Smart Waste Management Platform

GreenVision AI is an intelligent environmental monitoring platform designed to make waste reporting, tracking, and cleanup management more efficient through Artificial Intelligence.

The platform enables citizens to report environmental issues by uploading images, uses AI to analyze reported waste, and connects government authorities and volunteers to coordinate cleanup activities.

Our mission is to build cleaner, greener, and more sustainable communities through technology and citizen participation.

---

## 🚀 Key Features

### 1. AI-Powered Waste Detection
- Analyze uploaded images to identify different types of waste.
- Detect waste categories and estimate severity.
- Generate AI-based confidence scores.
- Evaluate potential environmental risks.
- Suggest appropriate actions and responsible authorities.

### 2. Smart Environmental Reporting
- Submit environmental complaints with images and location details.
- Track report status and progress.
- View report history through a personalized dashboard.
- Receive email notifications about report updates.

### 3. Government Dashboard
- Access and manage citizen-submitted reports.
- Review AI-generated analysis.
- Approve or reject reports.
- Assign priorities and deadlines.
- Assign reports to responsible officers.
- Monitor environmental reporting analytics.

### 4. Volunteer Management
- Volunteer registration and profile management.
- Accept and manage cleanup tasks.
- Track assigned and completed activities.
- Earn reward points for contributing to cleanup initiatives.

### 5. AI-Based Cleanup Verification
- Upload before-and-after cleanup images.
- Analyze cleanup evidence using AI.
- Evaluate whether waste has been removed.
- Verify whether the cleanup matches the original report.
- Generate cleanup quality assessments.

### 6. Location-Based Monitoring
- Capture geographical coordinates of reported issues.
- Visualize environmental reports on an interactive map.
- Help authorities identify affected locations.

### 7. Notifications & Email Updates
- Report submission confirmations.
- Report approval and rejection notifications.
- Cleanup task status updates.
- Volunteer-related notifications.
- Important activity updates.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI Integration | Python, Google Gemini API |
| Image Storage | Cloudinary |
| Authentication | JWT, Google Authentication, OTP |
| Maps | Leaflet.js |
| API Communication | Axios |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
                 CITIZEN / VOLUNTEER / ADMIN
                            |
                            v
                     React Frontend
                            |
                            v
                     Node.js Backend
                            |
              +-------------+-------------+
              |             |             |
              v             v             v
          MongoDB       Cloudinary    Authentication
              |             |
              |             v
              |       Image Storage
              |
              v
         Python AI Engine
              |
             
