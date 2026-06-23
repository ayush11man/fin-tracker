# Fin Tracker - Project TODO

## Core Features

### Database & Data Models
- [x] Create database schema for accounts, transactions, and categories
- [x] Set up Drizzle ORM models and migrations
- [x] Implement transaction types (income, expense, transfer)
- [x] Create category management system

### Navigation & Layout
- [x] Set up tab bar navigation (Dashboard, Transactions, Accounts, Analytics, Settings)
- [x] Create screen layouts with ScreenContainer
- [x] Implement safe area handling
- [x] Add tab bar icons and labels

### Dashboard Screen
- [x] Display total balance across all accounts
- [x] Show monthly spending, income, and net change
- [x] Display recent transactions list (last 5)
- [ ] Show mini pie chart of spending by category
- [x] Add "Add Transaction" quick action button
- [x] Add "View All Transactions" navigation

### Transactions Screen
- [x] Create transaction list view with FlatList
- [x] Display transaction details (date, category, amount, account)
- [x] Implement transaction filtering (by date, category, account)
- [x] Add search functionality for transactions
- [x] Implement sorting options (date, amount, category)
- [ ] Add transaction detail view on tap

### Accounts Screen
- [x] Display list of all accounts with balances
- [x] Show account type badges
- [x] Implement "Add Account" functionality
- [ ] Create account detail view
- [ ] Show account-specific transaction history
- [ ] Add edit/delete account options

### Add Transaction Screen
- [x] Create transaction type selector (Income, Expense, Transfer)
- [x] Build amount input field with currency formatting
- [x] Implement category selector with icons
- [x] Create account selector dropdown
- [ ] Add date/time picker
- [x] Add optional description field
- [x] Implement form validation
- [x] Save transaction to database
- [ ] Show success feedback after save

### Analytics Screen
- [x] Create pie chart for spending by category
- [ ] Implement line chart for monthly trends
- [ ] Build bar chart for top spending categories
- [ ] Add period selector (weekly, monthly, yearly views)
- [ ] Implement chart filtering by date range
- [ ] Add category-specific drill-down view
- [ ] Implement data export functionality

### Settings Screen
- [x] Create settings page layout
- [ ] Add currency selection
- [ ] Implement theme toggle (light/dark mode)
- [ ] Add category management
- [ ] Implement data export/backup
- [ ] Add reset data option
- [x] Add app version display

## UI/UX Polish
- [x] Create custom app icon and logo
- [x] Update app branding in app.config.ts
- [ ] Implement color scheme from design.md
- [ ] Add haptic feedback to buttons
- [ ] Implement press states for interactive elements
- [ ] Add loading indicators for data operations
- [ ] Create empty state screens
- [ ] Add error handling and user feedback

## Charts & Visualization
- [ ] Integrate chart library (react-native-svg or similar)
- [ ] Implement pie chart component
- [ ] Implement line chart component
- [ ] Implement bar chart component
- [ ] Add chart animations
- [ ] Create legend and labels for charts

## Data Management
- [ ] Implement local data persistence with AsyncStorage
- [ ] Create data validation layer
- [ ] Add transaction history management
- [ ] Implement account balance calculations
- [ ] Create category management utilities

## Testing & Quality
- [ ] Write unit tests for data models
- [ ] Test transaction creation and updates
- [ ] Test account management
- [ ] Test chart calculations
- [ ] Manual testing on iOS and Android

## Deployment
- [ ] Generate app icon and splash screen
- [ ] Update app.config.ts with final branding
- [ ] Create checkpoint before publishing
- [ ] Build APK for Android
- [ ] Build IPA for iOS
