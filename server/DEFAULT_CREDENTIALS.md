# Default Credentials for Crime Prediction System

This document explains the default authentication credentials for the Crime Prediction System.

## Overview

The system automatically creates default Officer and Admin accounts when the server starts. These credentials can be customized via environment variables.

## Default Credentials

### Officer Account
- **Email**: `officer@crimeprediction.com`
- **Password**: `Officer@123`
- **Role**: Officer

### Admin Account
- **Email**: `admin@crimeprediction.com`
- **Password**: `Admin@123`
- **Role**: Admin

## Configuration

To customize these credentials, update your `.env` file in the `server` directory with the following variables:

```env
# Default Officer Credentials
DEFAULT_OFFICER_EMAIL=your_officer_email@example.com
DEFAULT_OFFICER_PASSWORD=YourOfficerPassword123

# Default Admin Credentials
DEFAULT_ADMIN_EMAIL=your_admin_email@example.com
DEFAULT_ADMIN_PASSWORD=YourAdminPassword123
```

## How It Works

1. On server startup, the system automatically checks if the default Officer and Admin accounts exist in the database.
2. If they don't exist, the accounts are created with the credentials from your `.env` file.
3. If they already exist but the passwords have changed in `.env`, the passwords will be updated.
4. The accounts are only seeded when the server starts, ensuring they always match your configured credentials.

## Manual Seeding

You can also manually seed the default users by running:

```bash
cd server
npm run seed
```

This command will display the current default credentials in the console.

## Security Notes

⚠️ **Important**: These are development defaults. In production:
- Change the default passwords immediately
- Use strong, unique passwords
- Consider disabling automatic seeding in production
- Implement proper user management

## Usage

Officers and Admins can log in using these credentials on the login page. The system respects role-based access control, so:
- Officers can access officer-specific features
- Admins can access all features including admin-only areas

