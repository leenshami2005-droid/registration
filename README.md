# Student Course Registration System

React Native app for managing student accounts, courses, and course registration.

## Group members
- Rahaf AlHadidi
- Jood Kloub
- Leen Shami

## Running the application
```bash
npm install
npm start
```

For the browser version:
```bash
npm run web
```

Choose **Admin dashboard** to create student accounts and add courses. The app
generates a student ID (`STU-1001`, etc.) and a temporary password when an
account is created; share the displayed credentials with the student. Students
sign in with those credentials and can enroll in or withdraw from courses, up to
18 total credit hours. Admins can edit course titles and capacities; course codes
and credit hours remain fixed after creation, and capacity cannot go below current
enrollment.

## Data storage and prototype limitations
Accounts, courses, and enrollments are saved on the current device and restored
when the app is reopened or refreshed. Browser data is local to that browser;
it is not synchronized to other devices. Clearing the app/browser storage will
remove the saved records. On first use, the admin chooses a password; it is
stored locally on that device and required to open the admin dashboard. Student
passwords are visible to the signed-in admin and both student and admin passwords
are stored locally without secure server-side authentication. This prototype gate
is not suitable for protecting real student data.

## Running the tests (Part 5)
```bash
npm test
```
The 21 Jest test cases in `tests/RegistrationSystem.test.js` cover the functional
requirements and business rules, including student sign-in, saved data, and the
18-credit-hour limit. Test case IDs TC-01 to TC-21 correspond to the Part 5 report.

## Checking code quality (Part 5)
```bash
npm run lint
```
ESLint checks `src` and `tests` using `eslint:recommended` and the project style rules.

## Part 5 deliverable
The report is available at `docs/Part5-Testing-and-Code-Quality.pdf`. Raw Jest and
ESLint output from the submitted testing work is preserved in `evidence/`.

## Project structure
| File | Responsibility |
|---|---|
| `App.tsx` | Admin dashboard and student sign-in/enrollment screens |
| `src/Student.js` | Holds a student's identity and verifies credentials |
| `src/Course.js` | Holds a course's details and reports remaining seats |
| `src/Registration.js` | Links one student to one course, with the date |
| `src/RegistrationSystem.js` | Holds the collections and enforces every business rule |
| `src/main.js` | Legacy console entry point |
| `docs/StudentCourseRegistration.puml` | PlantUML source of the class diagram |

The business rules live in `RegistrationSystem`, which never reads input and never
prints. That separation is what allows the rules to be tested automatically.
# registration
