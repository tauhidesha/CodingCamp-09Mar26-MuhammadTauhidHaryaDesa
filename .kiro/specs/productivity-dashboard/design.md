# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a client-side web application built with vanilla HTML, CSS, and JavaScript that provides essential productivity tools in a single interface. The application runs entirely in the browser without requiring a backend server, using the browser's Local Storage API for data persistence.

The dashboard consists of four main functional areas:

1. **Time and Greeting Display**: Shows current time, date, and contextual greeting based on time of day
2. **Focus Timer**: A 25-minute countdown timer for focused work sessions
3. **Task Manager**: A to-do list with create, read, update, and delete operations
4. **Quick Links Manager**: A collection of favorite website shortcuts

The application follows a simple, maintainable architecture with clear separation between presentation (HTML), styling (CSS), and behavior (JavaScript). All data operations use the browser's Local Storage API, making the application portable and suitable for both standalone use and browser extension deployment.

## Architecture

### High-Level Architecture

The application follows a modular, component-based architecture within a single JavaScript file:

```
┌─────────────────────────────────────────────────────────┐
│                    index.html (View)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ Greeting │ │  Timer   │ │  Tasks   │ │  Links   │  │
│  │  Widget  │ │  Widget  │ │  Widget  │ │  Widget  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────┐
│              app.js (Controller & Logic)                 │
│  ┌──────────────────────────────────────────────────┐  │
│  │           Application Initialization              │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐  │
│  │   Greeting   │ │    Timer     │ │   Storage    │  │
│  │   Manager    │ │   Manager    │ │   Manager    │  │
│  └──────────────┘ └──────────────┘ └──────────────┘  │
│  ┌──────────────┐ ┌──────────────┐                    │
│  │     Task     │ │  Quick Link  │                    │
│  │   Manager    │ │   Manager    │                    │
│  └──────────────┘ └──────────────┘                    │
└─────────────────────────────────────────────────────────┘
                           ↕
┌─────────────────────────────────────────────────────────┐
│          Browser Local Storage (Persistence)             │
│  ┌──────────────────────┐ ┌──────────────────────┐    │
│  │   tasks: Task[]      │ │  links: QuickLink[]  │    │
│  └──────────────────────┘ └──────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### Architectural Principles

1. **No Framework Dependencies**: Pure vanilla JavaScript for maximum portability and minimal overhead
2. **Single Responsibility**: Each manager handles one specific domain (greeting, timer, tasks, links, storage)
3. **DOM Manipulation**: Direct DOM API usage for rendering and event handling
4. **Synchronous Storage**: Local Storage operations are synchronous and immediate
5. **Event-Driven Updates**: User interactions trigger immediate DOM updates and storage persistence
6. **Stateless Rendering**: UI reflects current state; no complex state management needed

### File Structure

```
productivity-dashboard/
├── index.html          # Main HTML structure and semantic markup
├── css/
│   └── styles.css      # All styling, layout, and visual design
└── js/
    └── app.js          # All JavaScript logic and functionality
```

## Components and Interfaces

### 1. Greeting Manager

**Responsibility**: Display current time, date, and time-appropriate greeting

**DOM Elements**:
- `#current-time`: Displays time in 12-hour format (e.g., "2:30 PM")
- `#current-date`: Displays date (e.g., "Monday, January 15, 2024")
- `#greeting`: Displays contextual greeting (e.g., "Good morning")

**Functions**:

```javascript
function updateGreeting()
```
- Called every second via `setInterval`
- Gets current date/time using `new Date()`
- Formats time as 12-hour with AM/PM
- Formats date with day name and full date
- Determines greeting based on hour (5-11: morning, 12-16: afternoon, 17-20: evening, 21-4: night)
- Updates DOM elements with formatted values

### 2. Timer Manager

**Responsibility**: Manage 25-minute focus timer with start/stop/reset controls

**State**:
- `timerInterval`: Reference to active interval (null when stopped)
- `timeRemaining`: Seconds remaining (initialized to 1500)
- `isRunning`: Boolean flag for timer state

**DOM Elements**:
- `#timer-display`: Shows time in MM:SS format
- `#start-btn`: Starts/resumes timer
- `#stop-btn`: Pauses timer
- `#reset-btn`: Resets to 25:00

**Functions**:

```javascript
function startTimer()
```
- Sets `isRunning = true`
- Creates interval that decrements `timeRemaining` every second
- Updates display via `updateTimerDisplay()`
- Disables start button, enables stop button
- Stops automatically when reaching zero

```javascript
function stopTimer()
```
- Clears interval
- Sets `isRunning = false`
- Enables start button, disables stop button

```javascript
function resetTimer()
```
- Stops timer if running
- Sets `timeRemaining = 1500`
- Updates display to "25:00"

```javascript
function updateTimerDisplay()
```
- Converts `timeRemaining` to MM:SS format
- Updates `#timer-display` text content

```javascript
function formatTime(seconds)
```
- Takes seconds as input
- Returns formatted string "MM:SS"
- Pads single digits with leading zero

### 3. Storage Manager

**Responsibility**: Abstract Local Storage operations with error handling

**Functions**:

```javascript
function saveToStorage(key, data)
```
- Serializes data to JSON
- Stores in Local Storage with given key
- Handles quota exceeded errors
- Returns success/failure boolean

```javascript
function loadFromStorage(key)
```
- Retrieves item from Local Storage
- Parses JSON to object
- Returns null if not found or corrupted
- Handles JSON parse errors gracefully

```javascript
function removeFromStorage(key)
```
- Removes item from Local Storage
- Used for cleanup operations

### 4. Task Manager

**Responsibility**: Manage task list with CRUD operations and persistence

**Storage Key**: `"productivity-dashboard-tasks"`

**Data Structure**:
```javascript
Task {
  id: string,          // Unique identifier (timestamp-based)
  text: string,        // Task description
  completed: boolean   // Completion status
}
```

**DOM Elements**:
- `#task-input`: Text input for new tasks
- `#add-task-btn`: Button to add task
- `#task-list`: Container for task items

**Functions**:

```javascript
function loadTasks()
```
- Loads tasks array from Local Storage
- Returns empty array if none exist
- Called on initialization

```javascript
function saveTasks(tasks)
```
- Saves tasks array to Local Storage
- Called after any modification

```javascript
function renderTasks(tasks)
```
- Clears task list container
- Creates DOM elements for each task
- Applies completed styling if needed
- Attaches event listeners to buttons

```javascript
function addTask(text)
```
- Validates text is not empty
- Creates new task object with unique ID
- Adds to tasks array
- Saves to storage
- Re-renders task list
- Clears input field

```javascript
function editTask(id, newText)
```
- Finds task by ID
- Updates text property
- Saves to storage
- Re-renders task list

```javascript
function toggleTaskComplete(id)
```
- Finds task by ID
- Toggles completed boolean
- Saves to storage
- Re-renders task list

```javascript
function deleteTask(id)
```
- Filters out task with given ID
- Saves updated array to storage
- Re-renders task list

```javascript
function createTaskElement(task)
```
- Creates DOM structure for single task
- Returns task element with checkbox, text, edit/delete buttons
- Attaches inline event handlers

### 5. Quick Links Manager

**Responsibility**: Manage quick links with add/delete operations and persistence

**Storage Key**: `"productivity-dashboard-links"`

**Data Structure**:
```javascript
QuickLink {
  id: string,    // Unique identifier (timestamp-based)
  name: string,  // Display name
  url: string    // Target URL
}
```

**DOM Elements**:
- `#link-name-input`: Text input for link name
- `#link-url-input`: Text input for URL
- `#add-link-btn`: Button to add link
- `#links-list`: Container for link items

**Functions**:

```javascript
function loadLinks()
```
- Loads links array from Local Storage
- Returns empty array if none exist
- Called on initialization

```javascript
function saveLinks(links)
```
- Saves links array to Local Storage
- Called after any modification

```javascript
function renderLinks(links)
```
- Clears links list container
- Creates DOM elements for each link
- Attaches event listeners to links and delete buttons

```javascript
function addLink(name, url)
```
- Validates name and URL are not empty
- Creates new link object with unique ID
- Adds to links array
- Saves to storage
- Re-renders links list
- Clears input fields

```javascript
function deleteLink(id)
```
- Filters out link with given ID
- Saves updated array to storage
- Re-renders links list

```javascript
function createLinkElement(link)
```
- Creates DOM structure for single link
- Returns link element with clickable anchor and delete button
- Sets target="_blank" for new tab opening
- Attaches inline event handlers

### 6. Application Initialization

**Responsibility**: Initialize all components when DOM is ready

**Function**:

```javascript
function init()
```
- Called on `DOMContentLoaded` event
- Initializes greeting with first update and starts interval
- Initializes timer display
- Loads and renders tasks
- Loads and renders links
- Attaches event listeners to all interactive elements

## Data Models

### Task Model

```javascript
{
  id: string,          // Unique identifier (e.g., "task-1705334400000")
  text: string,        // Task description (e.g., "Complete project proposal")
  completed: boolean   // Completion status (true/false)
}
```

**Validation Rules**:
- `id`: Must be unique, generated using timestamp
- `text`: Must not be empty or whitespace-only
- `completed`: Must be boolean, defaults to false

**Storage Format**: JSON array in Local Storage
```javascript
[
  { "id": "task-1705334400000", "text": "Task 1", "completed": false },
  { "id": "task-1705334500000", "text": "Task 2", "completed": true }
]
```

### Quick Link Model

```javascript
{
  id: string,    // Unique identifier (e.g., "link-1705334400000")
  name: string,  // Display name (e.g., "GitHub")
  url: string    // Target URL (e.g., "https://github.com")
}
```

**Validation Rules**:
- `id`: Must be unique, generated using timestamp
- `name`: Must not be empty or whitespace-only
- `url`: Must not be empty or whitespace-only

**Storage Format**: JSON array in Local Storage
```javascript
[
  { "id": "link-1705334400000", "name": "GitHub", "url": "https://github.com" },
  { "id": "link-1705334500000", "name": "Gmail", "url": "https://gmail.com" }
]
```

### Timer State

The timer does not persist to Local Storage. State is maintained in memory:

```javascript
{
  timeRemaining: number,  // Seconds remaining (0-1500)
  isRunning: boolean,     // Whether timer is active
  timerInterval: number   // Interval ID (null when stopped)
}
```

### Greeting State

The greeting is computed on-demand and does not maintain persistent state. Calculation based on:

```javascript
{
  currentHour: number,    // 0-23 from Date.getHours()
  currentDate: Date       // Current date/time object
}
```

**Greeting Logic**:
- 5-11 (5:00 AM - 11:59 AM): "Good morning"
- 12-16 (12:00 PM - 4:59 PM): "Good afternoon"
- 17-20 (5:00 PM - 8:59 PM): "Good evening"
- 21-4 (9:00 PM - 4:59 AM): "Good night"

## Correctness Properties


*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Format Correctness

*For any* Date object, the time formatting function should produce a valid 12-hour format string with hours (1-12), minutes (00-59), and AM/PM indicator.

**Validates: Requirements 1.1**

### Property 2: Date Format Correctness

*For any* Date object, the date formatting function should produce a string containing the day name, month name, day number, and year.

**Validates: Requirements 1.2**

### Property 3: Greeting Time Range Correctness

*For any* hour of the day (0-23), the greeting function should return "Good morning" for hours 5-11, "Good afternoon" for hours 12-16, "Good evening" for hours 17-20, and "Good night" for hours 21-4.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

### Property 4: Timer Format Correctness

*For any* number of seconds between 0 and 1500, the timer formatting function should produce a valid MM:SS string with zero-padded minutes and seconds.

**Validates: Requirements 2.7**

### Property 5: Timer Reset Idempotence

*For any* timer state, calling reset should set the time remaining to 1500 seconds, and calling reset again should produce the same result.

**Validates: Requirements 2.5**

### Property 6: Timer Stop Preserves Time

*For any* timer state with time remaining, stopping the timer should preserve the current time remaining value without modification.

**Validates: Requirements 2.4**

### Property 7: Timer Button State Correctness

*For any* timer state, when the timer is running, the start button should be disabled and stop button enabled; when stopped or at zero, the start button should be enabled.

**Validates: Requirements 2.8, 2.9**

### Property 8: Task Creation Preserves Text

*For any* non-empty text string, creating a task should result in a task object with that exact text value.

**Validates: Requirements 3.1**

### Property 9: Task Edit Updates Text

*For any* existing task and any new non-empty text, editing the task should update its text property to the new value.

**Validates: Requirements 3.3**

### Property 10: Task Toggle Idempotence

*For any* task, toggling its completion status twice should return it to its original completion state.

**Validates: Requirements 3.5**

### Property 11: Task Deletion Removes from List

*For any* task list and any task ID in that list, deleting the task should result in a list that does not contain that ID.

**Validates: Requirements 3.7**

### Property 12: Task Storage Round-Trip

*For any* array of valid tasks, saving to storage and then loading from storage should produce an equivalent array with the same tasks in the same order.

**Validates: Requirements 3.2, 3.4, 3.6, 3.8, 3.9, 9.1, 9.3**

### Property 13: Completed Task Visual Indication

*For any* task with completed status set to true, the rendered DOM element should include visual styling that indicates completion (e.g., strikethrough class or style).

**Validates: Requirements 3.10**

### Property 14: Quick Link Creation Preserves Data

*For any* non-empty name and URL strings, creating a quick link should result in a link object with those exact values.

**Validates: Requirements 4.1**

### Property 15: Quick Link Anchor Attributes

*For any* quick link, the rendered anchor element should have href set to the link's URL and target attribute set to "_blank".

**Validates: Requirements 4.3**

### Property 16: Quick Link Deletion Removes from List

*For any* link list and any link ID in that list, deleting the link should result in a list that does not contain that ID.

**Validates: Requirements 4.4**

### Property 17: Quick Link Storage Round-Trip

*For any* array of valid quick links, saving to storage and then loading from storage should produce an equivalent array with the same links in the same order.

**Validates: Requirements 4.2, 4.5, 4.6, 9.2, 9.4**

### Property 18: Empty Input Rejection

*For any* string that is empty or contains only whitespace characters, attempting to create a task or quick link should be rejected and not modify the existing list.

**Validates: Requirements 4.7, 4.8**

### Property 19: Corrupted Storage Graceful Handling

*For any* invalid JSON string or malformed data in Local Storage, loading tasks or links should return an empty array without throwing errors.

**Validates: Requirements 9.5**

## Error Handling

### Local Storage Errors

**Quota Exceeded**:
- When Local Storage quota is exceeded during save operations, the application should catch the `QuotaExceededError`
- Display a user-friendly error message indicating storage is full
- Prevent the operation from completing but maintain application stability
- Implementation: Wrap `localStorage.setItem()` calls in try-catch blocks

**Corrupted Data**:
- When loading data from Local Storage, if JSON parsing fails, catch the `SyntaxError`
- Log the error to console for debugging
- Return empty array as fallback to allow application to continue
- Implementation: Wrap `JSON.parse()` calls in try-catch blocks

**Storage Unavailable**:
- If Local Storage is disabled or unavailable (e.g., private browsing mode), detect on initialization
- Display warning message to user that data will not persist
- Allow application to function with in-memory state only
- Implementation: Check `typeof Storage !== 'undefined'` before storage operations

### Timer Edge Cases

**Timer at Zero**:
- When timer reaches 0, stop the interval immediately
- Display "00:00" in the timer display
- Enable start button to allow restart
- Prevent negative time values

**Rapid Button Clicks**:
- Prevent multiple intervals from being created by checking `isRunning` flag
- Disable buttons during state transitions to prevent race conditions
- Clear existing interval before creating new one

### Input Validation

**Empty Task Text**:
- Trim whitespace from input before validation
- Reject empty strings and whitespace-only strings
- Provide visual feedback (e.g., input border color change)
- Do not clear input field on rejection to allow user to correct

**Empty Link Fields**:
- Validate both name and URL fields independently
- Trim whitespace from both inputs before validation
- Reject if either field is empty or whitespace-only
- Provide visual feedback indicating which field is invalid

**Invalid URLs**:
- Accept any non-empty string as URL (browser will handle invalid URLs)
- Do not perform complex URL validation to keep implementation simple
- Browser will show error if URL is malformed when user clicks link

### DOM Manipulation Errors

**Missing Elements**:
- Check for element existence before attaching event listeners
- Log warning to console if expected elements are not found
- Gracefully degrade functionality if optional elements are missing

**Event Listener Cleanup**:
- Remove old event listeners before re-rendering lists
- Use event delegation where possible to minimize listener management
- Clear intervals on page unload to prevent memory leaks

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific scenarios and property-based tests for comprehensive coverage of input spaces. This ensures both concrete examples work correctly and universal properties hold across all valid inputs.

### Unit Testing

Unit tests will focus on:

1. **Specific Examples**: Concrete test cases that demonstrate correct behavior
   - Timer initializes to 25:00
   - Greeting shows "Good morning" at 9:00 AM
   - Task with completed=true renders with strikethrough

2. **Edge Cases**: Boundary conditions and special scenarios
   - Timer at zero displays "00:00"
   - Empty string rejection for task creation
   - Corrupted JSON in Local Storage returns empty array

3. **Integration Points**: Component interactions
   - Adding task updates both DOM and storage
   - Deleting link removes from both display and storage
   - Loading page restores saved data

**Unit Test Framework**: Use a lightweight testing framework compatible with vanilla JavaScript (e.g., Jest, Mocha, or Vitest)

**Test Organization**:
```
tests/
├── greeting.test.js      # Time and greeting tests
├── timer.test.js         # Focus timer tests
├── tasks.test.js         # Task management tests
├── links.test.js         # Quick links tests
└── storage.test.js       # Storage operations tests
```

### Property-Based Testing

Property-based tests will verify universal properties across randomized inputs. Each test should run a minimum of 100 iterations to ensure comprehensive coverage.

**Property Test Framework**: Use a property-based testing library for JavaScript:
- **fast-check** (recommended): Mature library with good TypeScript support
- **jsverify**: Alternative option for property-based testing

**Property Test Configuration**:
```javascript
// Example configuration for fast-check
fc.assert(
  fc.property(
    fc.integer(0, 1500), // Generate random seconds
    (seconds) => {
      const formatted = formatTime(seconds);
      // Assertions here
    }
  ),
  { numRuns: 100 } // Minimum 100 iterations
);
```

**Property Test Tags**: Each property test must include a comment referencing the design document property:

```javascript
// Feature: productivity-dashboard, Property 4: Timer Format Correctness
test('timer formatting produces valid MM:SS for all second values', () => {
  // Property test implementation
});
```

### Test Coverage Goals

- **Line Coverage**: Minimum 80% of JavaScript code
- **Branch Coverage**: Minimum 75% of conditional branches
- **Function Coverage**: 100% of exported functions

### Testing Priorities

**High Priority** (must test):
1. Data persistence round-trips (Properties 12, 17)
2. Input validation (Property 18)
3. Timer state management (Properties 5, 6, 7)
4. Storage error handling (Property 19)

**Medium Priority** (should test):
1. Formatting functions (Properties 1, 2, 4)
2. Greeting logic (Property 3)
3. CRUD operations (Properties 8, 9, 11, 14, 16)

**Low Priority** (nice to test):
1. Visual rendering (Properties 13, 15)
2. UI state consistency
3. Event handler attachment

### Manual Testing

Some requirements cannot be automated and require manual verification:

1. **Visual Design** (Requirement 5): Manual review of UI appearance
2. **Performance** (Requirement 6): Manual testing with browser dev tools
3. **Browser Compatibility** (Requirement 8): Manual testing across browsers
4. **Responsive Layout**: Manual testing at different viewport sizes

### Continuous Integration

- Run all tests on every commit
- Fail build if any test fails or coverage drops below thresholds
- Generate coverage reports for review
- Run property tests with fixed seed for reproducibility in CI

