# Students-CRUD



Students CRUD Demo with Fetch, Async/Await, Modal Editing, and Optimistic UI Updates





Live Preview : https://ahmedsa19980.github.io/Students-CRUD/


🧩Project Overview

This project is a one-page Students Management app. It loads student data from a public API, maps it into “students”, displays it in a clean list, and allows the user to add, edit, and delete students. Editing is done using a modal popup, and CRUD actions feel real because the UI updates immediately using a local in-memory list.

🧬 Core Concepts
🔹 Public API Integration (JSONPlaceholder as Demo Backend)
▪️ Uses GET /users to fetch initial data.
▪️ Maps users into student records (name, email, major, GPA).
▪️ Supports demo POST /users, PUT /users/:id, DELETE /users/:id.

🔹 Local State Management (In-Memory Students List)
▪️ Stores all students inside students[].
▪️ CRUD operations update this local list so the UI behaves like a real system.
▪️ Fixes the limitation that demo APIs do not persist changes.

🔹 Reusable Fetch Wrapper + HTTP Error Handling
▪️ Wraps fetch() inside apiFetch() to reduce repetition.
▪️ Checks response.ok and throws readable errors when needed.
▪️ Safely parses JSON even if the response body is empty.

🔹 Loading State + UI Locking
▪️ Shows a loading spinner while fetching students.
▪️ Disables Reload button to prevent duplicate requests.
▪️ Keeps user experience smooth and predictable.

🔹 Search Filtering (Client-Side)
▪️ Live filtering using the search input.
▪️ Matches by student name, email, or major.
▪️ Updates the “count shown” text instantly.

🔹 Create Student (POST) + Realistic UI Addition
▪️ Validates name and email before creating.
▪️ Sends a POST request (demo).
▪️ Adds the created student to the top of the list immediately.
▪️ Resets the form to default values after success.

🔹 Edit Student with Modal Workflow
▪️ Clicking “Edit” opens a modal popup.
▪️ Modal is pre-filled with student data.
▪️ Supports closing by Cancel, clicking outside, or Escape key.

🔹 Update Student (PUT) with Optimistic UI + Revert on Failure
▪️ Updates UI first (fast feedback).
▪️ Sends PUT request to server (demo).
▪️ If the request fails, restores the old student record automatically.

🔹 Delete Student (DELETE) with Confirmation + Optimistic Remove
▪️ Confirms deletion using confirm().
▪️ Removes student from UI immediately.
▪️ If delete fails, restores the old list from backup.

🔹 Safe Rendering (Basic XSS Protection)
▪️ Escapes user values before inserting into innerHTML.
▪️ Prevents user text from being treated as HTML tags/scripts.

🔗 Interconnection Between Concepts

🔹 Fetch wrapper → consistent API calls → cleaner CRUD logic.
🔹 Local state list → instant UI updates → real CRUD experience even on demo APIs.
🔹 Validation → prevents bad input → stable data and UI.
🔹 Modal editing → focused update flow → better user experience.
🔹 Optimistic updates → faster feedback → revert logic ensures reliability.
🔹 Search filtering → state-driven rendering → responsive management interface.
