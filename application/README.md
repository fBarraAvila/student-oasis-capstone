# Application Folder

## Purpose
The purpose of this folder is to store all the source code and related files for your team's application. Source code MUST NOT be in any of folder. <strong>YOU HAVE BEEN WARNED</strong>

You are free to organize the contents of the folder as you see fit. But remember your team is graded on how you use Git. This does include the structure of your application. Points will be deducted from poorly structured application folders.

## Please use the rest of the README.md to store important information for your team's application.

### Stack:
  - AWS EC2 Ubuntu 24.04
  - NGINX
  - Node.js + Express
  - PM2 Process Manager
  - MySQL v8.0.40

### Local Setup for Frontend/Backend Integration
To test the Milestone 2 prototype locally, you must have MySQL installed and running on your machine.

**1. Install MySQL**
* **Mac:** Run `brew install mysql` in your terminal, then start it with `brew services start mysql`.
* **Windows:** Download and install the MySQL Community Server. Make sure the MySQL service is running in your background tasks.

**2. Database Setup**
Log into MySQL in your terminal (run `mysql -u root` or `mysql -u root -p`) and execute these exact commands to create your local copy of the database:
`CREATE DATABASE team03_db;`
`CREATE USER 'team03'@'localhost' IDENTIFIED BY 'CSC648Team3';`
`GRANT ALL PRIVILEGES ON team03_db.* TO 'team03'@'localhost';`
`FLUSH PRIVILEGES;`

**3. App Setup**
1. Run `npm install` inside the `application/` folder to get all dependencies.
2. Create a `.env` file in the `application/` folder with the following credentials:
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=student_oasis
   SESSION_SECRET=change_me_to_a_random_secret
3. Run `npm run dev` to start the server. You should see "Connected to MySQL via environment variables!" in the terminal.
