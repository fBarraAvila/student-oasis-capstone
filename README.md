# Student Oasis

Student Oasis is a full-stack web application built for SFSU CSC 648/848 Software Engineering. The app helps students discover academic, career, wellness, and campus resources, save useful items, and manage student success goals.

## Disclaimer

This is a public portfolio version of a class team project. Sensitive credentials, private deployment information, database passwords, SSH keys, and internal class documents have been removed.

SFSU Software Engineering Project CSC 648-848, Spring 2026. For Demonstration Only.

## My Contributions

- Built backend features for resource and job search
- Implemented request handling, input validation, database queries, and pagination
- Worked on authentication, email verification, course catalog search, and dashboard data
- Helped test features across Chrome and Edge
- Used Git/GitHub for team development and code review

## Tech Stack

- Node.js
- Express.js
- MySQL
- JavaScript
- HTML/CSS
- AWS EC2

## Features

- User authentication
- Resource search
- Job and resource filtering
- Dashboard data
- Course catalog search
- Input validation
- Password hashing with bcrypt
- Environment-variable based configuration

## Security Notes

This public version does not include real credentials. Database settings and session secrets are loaded from environment variables.

Example environment variables:

DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=student_oasis
SESSION_SECRET=change_me_to_a_random_secret

## Project Structure

application/
  config/
  controllers/
  middleware/
  models/
  public/
  routes/
  scripts/
  services/
  utils/
  views/

## Run Locally

From the application folder:

npm install
npm start

A local MySQL database and environment variables are required.
