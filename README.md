# REDLINE – Online Car Marketplace

REDLINE is an online car marketplace designed to make buying and selling cars easier. The platform provides users with a simple interface to explore available cars, view vehicle details, and interact with car listings.

## About the Project

REDLINE is a web-based marketplace developed using HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB.

The project focuses on providing a user-friendly platform for browsing and managing car listings.

## Technologies Used

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Template Engine:** EJS
- **Additional Tools:** Git and GitHub

## Project Structure

```text
Redline-online-car-marketplace/
│
├── models/
├── public/
├── views/
├── app.js
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

## Features

- Online car marketplace interface
- Browse available car listings
- View car information and details
- User authentication
- Car listing management
- Responsive web interface

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/saravana132007/Redline-online-car-marketplace.git
```

### 2. Navigate to the Project Folder

```bash
cd Redline-online-car-marketplace
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file and add the required configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_session_secret
```

Use your own MongoDB connection string and a private session secret. Never upload this file to GitHub.

### 5. Start the Application

```bash
node app.js
```

Open your browser and visit:

```text
http://localhost:5000
```

## Future Improvements

- Advanced car search and filtering
- Improved user dashboard
- Enhanced listing management
- Additional marketplace features

## Author

**Saravana Raj**

## License

This project is currently available for educational and development purposes.
