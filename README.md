# Manufacturing Execution System (MES) - Demo

A browser-based manufacturing execution system for batch management, production logging, and traceability visualization. This is a demo application showcasing technical capabilities for potential licensing.

## 🚀 Getting Started

First, install dependencies:

```bash
pnpm install
```

Then, run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## ✨ Features Implemented

### Module 1: Operator Selection
- Simple dropdown to select operator (John Smith, Maria Garcia, Admin User)
- Role-based access control: "Operator" (can start/pause/complete) vs "Viewer" (read-only)
- All actions tagged with operator name
- Toast notification on successful login

### Module 2: Active Batches Panel
- Display all batches in responsive card layout
- Each card shows:
  - Batch ID (e.g., B-001)
  - Product name
  - Target quantity + UoM
  - Status badge (Planned | In Process | Paused | Completed)
  - Real-time elapsed timer (HH:MM:SS format) for active batches
  - Operator assignment
  - Material count
- Action buttons: Start, Pause (with reason selection), Resume, Complete
- Loading states and toast notifications for all batch actions
- Role-based button disabling (viewers cannot perform actions)

### Module 3: Batch Completion Form
- Comprehensive form for completing batches:
  - Batch ID and generated Lot Number preview
  - Actual Yield input
  - Scrap Quantity input (optional)
  - Materials Used table with planned vs actual quantities
  - Completion Notes (optional)
- Form validation and error handling
- Loading state during submission
- Success toast with generated lot number

### Module 4: Production History
- Table view of all completed lots
- Advanced filtering:
  - Lot Number search
  - Product filter
  - Operator filter
  - Date range filters (from/to)
- Clear filters functionality
- Empty state messages differentiate between "no lots" vs "no matching filters"
- Error handling with retry functionality
- Loading states for async operations

### Module 5: Traceability Visualization
- Interactive graph visualization using React Flow
- Shows material relationships and batch dependencies
- Opens in a modal dialog from the history table
- Toast notification when loading traceability graph

### Additional Features
- **Dashboard Header**: Persistent navigation bar with:
  - App branding
  - Current operator display with role badge
  - Logout functionality
  - Reset Demo Data button with confirmation dialog
- **Error Boundary**: Graceful error handling with fallback UI
- **Loading States**: Comprehensive loading indicators for all async operations
- **Toast Notifications**: User feedback for all actions using Sonner
- **Responsive Design**: Mobile-first approach with full tablet and mobile support

## 💾 Data Persistence

Data is persisted to `localStorage` via Zustand's persist middleware:

- **Storage Key**: `"mes-storage"`
- **Persisted Data**:
  - All batches (with their current status, timestamps, operators)
  - All completed lots
  - Current operator session
- **Persistence Behavior**:
  - Data persists across page refreshes
  - Data persists across browser sessions
  - Data is automatically loaded on application startup

### Clearing Data

You can clear persisted data in two ways:

1. **Using the UI**: Click the "Reset Demo Data" button in the dashboard header (requires confirmation)
2. **Manual Clear**: Open browser DevTools → Application → Local Storage → Delete `mes-storage` key

**Note**: The reset function resets batches to initial state and clears all completed lots, but keeps the current operator session active.

## 🧪 Testing Instructions

### Testing Data Persistence

1. Complete a batch using the completion form
2. Note the generated lot number
3. Refresh the page (F5 or Cmd+R)
4. Navigate to the "History" tab
5. Verify the completed lot appears in the history table with the same lot number

### Testing Role-Based Access

1. Log out (click "Logout" in header)
2. Log in as a "Viewer" role
3. Navigate to the dashboard
4. Verify that all action buttons (Start, Pause, Resume, Complete) are disabled
5. Verify that the "Reset Demo Data" button is disabled
6. Verify that you can still view batches and history

### Testing Reset Functionality

1. Complete a batch or perform several batch actions
2. Click "Reset Demo Data" in the header
3. Confirm the reset in the dialog
4. Verify:
   - All batches return to their initial state
   - All completed lots are cleared from history
   - Toast notification shows "Demo data has been reset successfully"
   - Current operator session remains active

### Testing Responsive Design

1. Open the application in a browser
2. Open DevTools (F12)
3. Toggle device toolbar (Ctrl+Shift+M / Cmd+Shift+M)
4. Test different screen sizes:
   - Mobile (375px width)
   - Tablet (768px width)
   - Desktop (1920px width)
5. Verify:
   - Dashboard header stacks vertically on mobile
   - Batch cards display in single column on mobile
   - All buttons are easily tappable (minimum 44x44px)
   - Tabs are scrollable on small screens
   - History table is readable and scrollable

### Testing Error Handling

1. Open browser DevTools Console
2. Perform various actions (start batch, complete batch, etc.)
3. Verify no errors appear in console
4. If an error occurs, verify the error boundary displays a user-friendly message
5. Test the "Try Again" and "Go to Dashboard" buttons in the error boundary

### Testing Loading States

1. Perform batch actions (Start, Pause, Resume)
2. Verify buttons show "Processing..." text during action
3. Verify buttons are disabled during processing
4. Verify toast notifications appear after completion

## ⚠️ Known Limitations

- **Demo Data Only**: This is a demo application with no backend integration
- **localStorage Size Limits**: Browser localStorage typically has a 5-10MB limit depending on the browser
- **Single User Session**: Only one operator can be logged in per browser session (no multi-user support)
- **No Real-Time Updates**: Data changes are not synchronized across multiple browser tabs/windows
- **No Data Validation**: No server-side validation or business rule enforcement
- **No Authentication**: Operator selection is a simple dropdown, not a secure authentication system

## 🔮 Future Enhancements

Based on the specification document, potential future enhancements include:

- **Backend Integration**: Connect to a real backend API for data persistence
- **NetSuite Integration**: Integrate with NetSuite for ERP data synchronization
- **Multi-User Support**: Support multiple concurrent users with real-time updates
- **Advanced Reporting**: Generate production reports and analytics
- **Batch Templates**: Create reusable batch templates
- **Material Management**: Full material inventory management
- **Quality Control**: Quality checkpoints and approval workflows
- **Notifications**: Real-time notifications for batch status changes
- **Export Functionality**: Export history data to CSV/Excel
- **Advanced Filtering**: More sophisticated filtering options (date ranges, status combinations)
- **Batch Scheduling**: Schedule batches for future execution
- **Audit Trail**: Complete audit log of all actions

## 🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **State Management**: Zustand with persist middleware
- **UI Library**: shadcn/ui + Tailwind CSS
- **Visualization**: React Flow (for traceability graph)
- **Toast Notifications**: Sonner
- **Data Storage**: localStorage (via Zustand persist)
- **Date Formatting**: date-fns

## 📚 Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Zustand Documentation](https://zustand-demo.pmnd.rs/) - learn about Zustand state management
- [shadcn/ui Documentation](https://ui.shadcn.com/) - learn about shadcn/ui components
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) - learn about Tailwind CSS

## 📄 License

This is a demo application for showcasing technical capabilities.
