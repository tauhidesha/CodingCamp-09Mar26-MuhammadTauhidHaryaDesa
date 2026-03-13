# Implementation Plan: Productivity Dashboard

## Overview

This plan implements a vanilla JavaScript productivity dashboard with four main components: time-based greeting, 25-minute focus timer, task manager, and quick links manager. The implementation follows a modular architecture with all logic in a single JavaScript file, styling in one CSS file, and semantic HTML structure. Data persists using browser Local Storage API.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create index.html at root with semantic structure for all four widgets
  - Create css/styles.css with basic reset and layout structure
  - Create js/app.js with initialization skeleton
  - Add DOM element IDs for greeting (#current-time, #current-date, #greeting), timer (#timer-display, #start-btn, #stop-btn, #reset-btn), tasks (#task-input, #add-task-btn, #task-list), and links (#link-name-input, #link-url-input, #add-link-btn, #links-list)
  - _Requirements: 7.1, 7.2, 7.3, 10.1, 10.2, 10.3_

- [x] 2. Implement Storage Manager with error handling
  - [x] 2.1 Create saveToStorage function with JSON serialization and quota error handling
    - Implement try-catch for QuotaExceededError
    - Return boolean success/failure indicator
    - _Requirements: 9.1, 9.2, 9.6_
  
  - [x] 2.2 Create loadFromStorage function with JSON parsing and corruption handling
    - Implement try-catch for SyntaxError
    - Return null for missing or corrupted data
    - _Requirements: 9.3, 9.4, 9.5_
  
  - [x]* 2.3 Write property test for Storage Manager
    - **Property 19: Corrupted Storage Graceful Handling**
    - **Validates: Requirements 9.5**

- [x] 3. Implement Greeting Manager with time and date formatting
  - [x] 3.1 Create formatTime function for 12-hour format with AM/PM
    - Convert 24-hour to 12-hour format
    - Handle midnight (0) and noon (12) edge cases
    - _Requirements: 1.1_
  
  - [x] 3.2 Create formatDate function for readable date display
    - Format as "DayName, MonthName Day, Year"
    - Use Date methods for day/month names
    - _Requirements: 1.2_
  
  - [x] 3.3 Create getGreeting function based on hour ranges
    - Return "Good morning" for hours 5-11
    - Return "Good afternoon" for hours 12-16
    - Return "Good evening" for hours 17-20
    - Return "Good night" for hours 21-4
    - _Requirements: 1.3, 1.4, 1.5, 1.6_
  
  - [x] 3.4 Create updateGreeting function to update DOM every second
    - Get current Date object
    - Update #current-time, #current-date, #greeting elements
    - Set up setInterval for 1-second updates
    - _Requirements: 1.7_
  
  - [x]* 3.5 Write property tests for Greeting Manager
    - **Property 1: Time Format Correctness**
    - **Validates: Requirements 1.1**
  
  - [x]* 3.6 Write property tests for date formatting
    - **Property 2: Date Format Correctness**
    - **Validates: Requirements 1.2**
  
  - [x]* 3.7 Write property tests for greeting time ranges
    - **Property 3: Greeting Time Range Correctness**
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6**

- [x] 4. Implement Focus Timer with start/stop/reset controls
  - [x] 4.1 Create timer state variables and formatTime function
    - Initialize timeRemaining to 1500 seconds
    - Create formatTime function for MM:SS display with zero-padding
    - Create isRunning flag and timerInterval reference
    - _Requirements: 2.1, 2.7_
  
  - [x] 4.2 Create updateTimerDisplay function
    - Convert timeRemaining to MM:SS format
    - Update #timer-display text content
    - _Requirements: 2.3, 2.7_
  
  - [x] 4.3 Create startTimer function with countdown logic
    - Check isRunning flag to prevent multiple intervals
    - Create interval that decrements timeRemaining every second
    - Stop at zero and display "00:00"
    - Update button states (disable start, enable stop)
    - _Requirements: 2.2, 2.3, 2.6, 2.8_
  
  - [x] 4.4 Create stopTimer function to pause countdown
    - Clear interval and set isRunning to false
    - Preserve current timeRemaining value
    - Update button states (enable start, disable stop)
    - _Requirements: 2.4, 2.9_
  
  - [x] 4.5 Create resetTimer function to return to 25 minutes
    - Stop timer if running
    - Set timeRemaining to 1500
    - Update display to "25:00"
    - _Requirements: 2.5_
  
  - [x]* 4.6 Write property tests for timer formatting
    - **Property 4: Timer Format Correctness**
    - **Validates: Requirements 2.7**
  
  - [x]* 4.7 Write property tests for timer reset behavior
    - **Property 5: Timer Reset Idempotence**
    - **Validates: Requirements 2.5**
  
  - [x]* 4.8 Write property tests for timer stop behavior
    - **Property 6: Timer Stop Preserves Time**
    - **Validates: Requirements 2.4**
  
  - [x]* 4.9 Write property tests for timer button states
    - **Property 7: Timer Button State Correctness**
    - **Validates: Requirements 2.8, 2.9**

- [x] 5. Checkpoint - Ensure greeting and timer work correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Task Manager with CRUD operations
  - [x] 6.1 Create loadTasks and saveTasks functions
    - Use storage key "productivity-dashboard-tasks"
    - loadTasks returns empty array if none exist
    - saveTasks uses Storage Manager
    - _Requirements: 3.2, 3.9_
  
  - [x] 6.2 Create addTask function with validation
    - Validate text is not empty or whitespace-only
    - Generate unique ID using timestamp
    - Create task object with id, text, completed=false
    - Save to storage and re-render
    - Clear input field after adding
    - _Requirements: 3.1, 3.2_
  
  - [x] 6.3 Create editTask function to update task text
    - Find task by ID in array
    - Update text property with new value
    - Save to storage and re-render
    - _Requirements: 3.3, 3.4_
  
  - [x] 6.4 Create toggleTaskComplete function
    - Find task by ID and toggle completed boolean
    - Save to storage and re-render
    - _Requirements: 3.5, 3.6_
  
  - [x] 6.5 Create deleteTask function
    - Filter out task with given ID
    - Save updated array to storage and re-render
    - _Requirements: 3.7, 3.8_
  
  - [x] 6.6 Create createTaskElement function for DOM rendering
    - Create checkbox, text span, edit button, delete button
    - Apply completed styling (strikethrough) if task.completed is true
    - Attach event listeners for checkbox, edit, delete
    - Return task element
    - _Requirements: 3.10_
  
  - [x] 6.7 Create renderTasks function
    - Clear #task-list container
    - Create and append element for each task
    - Called after any task modification
    - _Requirements: 3.9_
  
  - [x]* 6.8 Write property tests for task creation
    - **Property 8: Task Creation Preserves Text**
    - **Validates: Requirements 3.1**
  
  - [x]* 6.9 Write property tests for task editing
    - **Property 9: Task Edit Updates Text**
    - **Validates: Requirements 3.3**
  
  - [x]* 6.10 Write property tests for task toggle
    - **Property 10: Task Toggle Idempotence**
    - **Validates: Requirements 3.5**
  
  - [x]* 6.11 Write property tests for task deletion
    - **Property 11: Task Deletion Removes from List**
    - **Validates: Requirements 3.7**
  
  - [x]* 6.12 Write property tests for task storage round-trip
    - **Property 12: Task Storage Round-Trip**
    - **Validates: Requirements 3.2, 3.4, 3.6, 3.8, 3.9, 9.1, 9.3**
  
  - [x]* 6.13 Write property tests for completed task visual indication
    - **Property 13: Completed Task Visual Indication**
    - **Validates: Requirements 3.10**
  
  - [x]* 6.14 Write property tests for empty input rejection
    - **Property 18: Empty Input Rejection (Tasks)**
    - **Validates: Requirements 4.7, 4.8**

- [x] 7. Implement Quick Links Manager with add/delete operations
  - [x] 7.1 Create loadLinks and saveLinks functions
    - Use storage key "productivity-dashboard-links"
    - loadLinks returns empty array if none exist
    - saveLinks uses Storage Manager
    - _Requirements: 4.2, 4.6_
  
  - [x] 7.2 Create addLink function with validation
    - Validate name and URL are not empty or whitespace-only
    - Generate unique ID using timestamp
    - Create link object with id, name, url
    - Save to storage and re-render
    - Clear input fields after adding
    - _Requirements: 4.1, 4.2, 4.7, 4.8_
  
  - [x] 7.3 Create deleteLink function
    - Filter out link with given ID
    - Save updated array to storage and re-render
    - _Requirements: 4.4, 4.5_
  
  - [x] 7.4 Create createLinkElement function for DOM rendering
    - Create anchor element with href=url and target="_blank"
    - Create delete button
    - Attach event listeners
    - Return link element
    - _Requirements: 4.3_
  
  - [x] 7.5 Create renderLinks function
    - Clear #links-list container
    - Create and append element for each link
    - Called after any link modification
    - _Requirements: 4.6_
  
  - [x]* 7.6 Write property tests for link creation
    - **Property 14: Quick Link Creation Preserves Data**
    - **Validates: Requirements 4.1**
  
  - [x]* 7.7 Write property tests for link anchor attributes
    - **Property 15: Quick Link Anchor Attributes**
    - **Validates: Requirements 4.3**
  
  - [x]* 7.8 Write property tests for link deletion
    - **Property 16: Quick Link Deletion Removes from List**
    - **Validates: Requirements 4.4**
  
  - [x]* 7.9 Write property tests for link storage round-trip
    - **Property 17: Quick Link Storage Round-Trip**
    - **Validates: Requirements 4.2, 4.5, 4.6, 9.2, 9.4**
  
  - [x]* 7.10 Write property tests for empty input rejection
    - **Property 18: Empty Input Rejection (Links)**
    - **Validates: Requirements 4.7, 4.8**

- [x] 8. Checkpoint - Ensure task and link managers work correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement application initialization and event wiring
  - [x] 9.1 Create init function called on DOMContentLoaded
    - Initialize greeting with first update and start interval
    - Initialize timer display to "25:00"
    - Load and render tasks from storage
    - Load and render links from storage
    - _Requirements: 3.9, 4.6_
  
  - [x] 9.2 Attach event listeners to all interactive elements
    - Timer buttons: start, stop, reset
    - Task input: add button and Enter key
    - Link inputs: add button and Enter key
    - _Requirements: 2.2, 2.4, 2.5, 3.1, 4.1_
  
  - [x] 9.3 Add Local Storage availability check
    - Check if Local Storage is available on init
    - Display warning if unavailable (e.g., private browsing)
    - Allow app to function with in-memory state only
    - _Requirements: 9.5_

- [x] 10. Implement CSS styling and visual design
  - [x] 10.1 Create base styles and layout
    - CSS reset and box-sizing
    - Container layout with flexbox or grid
    - Section spacing and visual hierarchy
    - _Requirements: 5.1, 5.3, 5.6_
  
  - [x] 10.2 Style typography and colors
    - Font family, sizes, and line spacing
    - Color scheme for text, backgrounds, borders
    - Ensure readability and contrast
    - _Requirements: 5.2, 5.5_
  
  - [x] 10.3 Add interactive element styles
    - Button hover and active states
    - Input focus states
    - Link hover effects
    - Completed task strikethrough styling
    - _Requirements: 5.4, 3.10_
  
  - [x] 10.4 Ensure responsive layout
    - Test at various viewport sizes
    - Ensure no horizontal scrolling on desktop
    - Adjust spacing and sizing as needed
    - _Requirements: 5.6_

- [x] 11. Final checkpoint and browser compatibility testing
  - Ensure all tests pass, ask the user if questions arise.

