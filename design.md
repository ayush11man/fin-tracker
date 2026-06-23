# Fin Tracker - Mobile App Design

## Overview
Fin Tracker is a personal finance tracking application that helps users monitor their savings, spending, and transfers. The app provides visual insights through charts and detailed transaction history.

## Screen List

1. **Dashboard (Home)** - Main overview screen with balance summary and quick stats
2. **Transactions** - Detailed list of all transactions with filtering options
3. **Accounts** - View and manage different accounts/savings buckets
4. **Add Transaction** - Form to record new spending, income, or transfers
5. **Analytics** - Visual charts showing spending breakdown and trends
6. **Settings** - App preferences and configuration

## Primary Content and Functionality

### Dashboard Screen
- **Balance Card**: Display total balance across all accounts
- **Quick Stats**: Show this month's spending, income, and net change
- **Recent Transactions**: Last 5 transactions with category icons
- **Quick Action Buttons**: "Add Transaction", "View All Transactions"
- **Chart Preview**: Mini pie chart showing spending by category

### Transactions Screen
- **Transaction List**: Scrollable list of all transactions with:
  - Date and time
  - Category with icon
  - Description/merchant name
  - Amount (positive for income, negative for spending)
  - Account name
- **Filter Options**: By date range, category, account, transaction type
- **Search**: Quick search by merchant/description
- **Sorting**: By date (newest first), amount, category

### Accounts Screen
- **Account Cards**: Each account showing:
  - Account name
  - Current balance
  - Account type badge (Checking, Savings, etc.)
  - Recent activity indicator
- **Add Account Button**: Create new account/savings bucket
- **Account Details**: Tap to view account-specific transactions and details

### Add Transaction Screen
- **Transaction Type Selector**: Income, Expense, Transfer
- **Amount Input**: Numeric input with currency symbol
- **Category Selector**: Predefined categories (Food, Transport, Entertainment, etc.)
- **Account Selector**: Choose which account to record transaction in
- **Date/Time Picker**: Set transaction date and time
- **Description Field**: Optional notes about the transaction
- **Submit Button**: Save transaction

### Analytics Screen
- **Spending Breakdown**: Pie chart showing expenses by category
- **Monthly Trend**: Line chart showing spending over last 6 months
- **Category Breakdown**: Bar chart or list showing top spending categories
- **Period Selector**: Toggle between weekly, monthly, yearly views
- **Export Option**: Share or export transaction data

### Settings Screen
- **Account Settings**: Manage profile and preferences
- **Currency**: Select preferred currency
- **Theme**: Light/dark mode toggle
- **Categories**: Customize transaction categories
- **Data Management**: Export, backup, or reset data

## Key User Flows

### Flow 1: Record a Spending Transaction
1. User taps "Add Transaction" button on Dashboard
2. Selects "Expense" transaction type
3. Enters amount (e.g., $25.50)
4. Selects category (e.g., "Food")
5. Chooses account (e.g., "Checking")
6. Adds optional description (e.g., "Lunch at Café")
7. Confirms date/time
8. Taps "Save" → Transaction appears in list and Dashboard updates

### Flow 2: Transfer Between Accounts
1. User taps "Add Transaction" on Dashboard
2. Selects "Transfer" transaction type
3. Enters amount
4. Selects source account (e.g., "Checking")
5. Selects destination account (e.g., "Savings")
6. Confirms and saves
7. Both accounts update their balances

### Flow 3: View Spending Analytics
1. User navigates to "Analytics" tab
2. Views pie chart of spending by category
3. Taps on a category to see detailed breakdown
4. Switches to monthly view to see trends
5. Can filter by date range or specific categories

### Flow 4: Manage Multiple Accounts
1. User navigates to "Accounts" tab
2. Views all accounts with current balances
3. Taps on an account to see its transaction history
4. Can add a new account by tapping "Add Account"
5. Enters account name and type, saves

## Color Choices

### Primary Brand Colors
- **Primary Tint**: `#0a7ea4` (Blue) - Used for buttons, highlights, and active states
- **Success Green**: `#22C55E` - Used for income and positive changes
- **Warning Orange**: `#F59E0B` - Used for alerts and warnings
- **Error Red**: `#EF4444` - Used for expenses and negative changes

### Neutral Colors
- **Background**: `#ffffff` (Light) / `#151718` (Dark)
- **Surface**: `#f5f5f5` (Light) / `#1e2022` (Dark) - Cards and elevated surfaces
- **Foreground**: `#11181C` (Light) / `#ECEDEE` (Dark) - Primary text
- **Muted**: `#687076` (Light) / `#9BA1A6` (Dark) - Secondary text

### Category Colors (for visual distinction)
- **Food**: `#FF6B6B` (Red)
- **Transport**: `#4ECDC4` (Teal)
- **Entertainment**: `#FFE66D` (Yellow)
- **Shopping**: `#95E1D3` (Mint)
- **Utilities**: `#A8E6CF` (Light Green)
- **Healthcare**: `#FFD3B6` (Peach)
- **Savings/Income**: `#22C55E` (Green)

## Design Principles

1. **One-Handed Usage**: All interactive elements positioned within thumb reach on bottom half of screen
2. **Clear Hierarchy**: Important information (balance, totals) displayed prominently at top
3. **Visual Feedback**: Immediate response to user actions (haptic feedback, state changes)
4. **Consistent Navigation**: Tab bar always visible for quick access to main sections
5. **Data Visualization**: Charts and icons make financial data easy to understand at a glance
6. **Accessibility**: High contrast colors, readable font sizes, clear labels
