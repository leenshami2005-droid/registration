const RegistrationSystem = require('../src/RegistrationSystem');

/**
 * Part 5 — Testing and Code Quality
 * Student Course Registration System
 *
 * Each test below is one test case from the traceability matrix in Part 3.
 * The test name starts with the test case ID (TC-xx) so that the Jest output
 * can be read directly against the test case table in the Part 5 report.
 */

let system;

beforeEach(() => {
  system = new RegistrationSystem();
});

describe('FR-1 Add a student', () => {
  test('TC-01 adds a student with a valid ID and name', () => {
    const result = system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');

    expect(result.success).toBe(true);
    expect(result.message).toBe('Student Avery Student added.');
    expect(system.students).toHaveLength(1);
    expect(system.findStudent('STU-1001').getName()).toBe('Avery Student');
  });

  test('TC-02 rejects a duplicate student ID (BR-1)', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');

    const result = system.addStudent('STU-1001', 'Different Name', 'Temp#5678');

    expect(result.success).toBe(false);
    expect(result.message).toBe('A student with ID STU-1001 already exists.');
    expect(system.students).toHaveLength(1);
    expect(system.findStudent('STU-1001').getName()).toBe('Avery Student');
  });

  test('TC-09 rejects an empty student ID or an empty name (BR-5)', () => {
    expect(system.addStudent('', 'Avery Student', 'Temp#1234')).toMatchObject({
      success: false,
      message: 'Student ID cannot be empty.',
    });
    expect(system.addStudent('   ', 'Avery Student', 'Temp#1234').success).toBe(false);
    expect(system.addStudent('STU-1002', '', 'Temp#1234')).toMatchObject({
      success: false,
      message: 'Student name cannot be empty.',
    });
    expect(system.students).toHaveLength(0);
  });

  test('TC-10 treats an ID with surrounding spaces as the same record (BR-1)', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');

    expect(system.addStudent('  STU-1001  ', 'Avery Twin', 'Temp#9999').success).toBe(false);
    expect(system.students).toHaveLength(1);
  });
});

describe('FR-2 Add a course', () => {
  test('TC-03 adds a course with valid details', () => {
    const result = system.addCourse('CS101', 'Introduction to Computing', 3, 30);

    expect(result.success).toBe(true);
    expect(result.message).toBe('Course CS101 added.');
    expect(system.findCourse('CS101').getRemainingSeats()).toBe(30);
  });

  test('TC-11 rejects a duplicate course code (BR-2)', () => {
    system.addCourse('CS101', 'Introduction to Computing', 3, 30);

    const result = system.addCourse('CS101', 'Another Course', 3, 10);

    expect(result.success).toBe(false);
    expect(result.message).toBe('A course with code CS101 already exists.');
    expect(system.courses).toHaveLength(1);
    expect(system.findCourse('CS101').getTitle()).toBe('Introduction to Computing');
  });

  test('TC-21 treats a course code with surrounding spaces as the same record (BR-2)', () => {
    system.addCourse('CS101', 'Introduction to Computing', 3, 30);

    expect(system.addCourse('  CS101  ', 'Duplicate Course', 3, 30).success).toBe(false);
    expect(system.courses).toHaveLength(1);
    expect(system.findCourse(' CS101 ').getTitle()).toBe('Introduction to Computing');
  });

  test('TC-12 rejects credit hours or capacity that are not positive integers (BR-5)', () => {
    expect(system.addCourse('CS102', 'Data Structures', 0, 30)).toMatchObject({
      success: false,
      message: 'Credit hours must be a positive whole number.',
    });
    expect(system.addCourse('CS103', 'Algorithms', -3, 30).success).toBe(false);
    expect(system.addCourse('CS104', 'Databases', 2.5, 30).success).toBe(false);
    expect(system.addCourse('CS105', 'Networks', 3, 0)).toMatchObject({
      success: false,
      message: 'Capacity must be a positive whole number.',
    });
    expect(system.courses).toHaveLength(0);
  });

  test('updates a course title and capacity without changing its code or credit hours', () => {
    system.addCourse('CS101', 'Old title', 3, 4);

    const result = system.updateCourse(' CS101 ', ' New title ', 6);

    expect(result.success).toBe(true);
    expect(result.data.getCode()).toBe('CS101');
    expect(result.data.getTitle()).toBe('New title');
    expect(result.data.getCreditHours()).toBe(3);
    expect(result.data.getCapacity()).toBe(6);
  });

  test('rejects invalid course edits and capacity below current enrollment', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');
    system.addStudent('STU-1002', 'Jordan Student', 'Temp#5678');
    system.addCourse('CS101', 'Computing', 3, 2);
    system.register('STU-1001', 'CS101');
    system.register('STU-1002', 'CS101');

    expect(system.updateCourse('CS101', '  ', 2).success).toBe(false);
    expect(system.updateCourse('CS101', 'Computing', 0).success).toBe(false);
    expect(system.updateCourse('CS101', 'Computing', 0.5).success).toBe(false);
    expect(system.updateCourse('CS101', 'Computing', 0).message).toBe(
      'Capacity must be a positive whole number.'
    );
    expect(system.updateCourse('CS101', 'Computing', 1).message).toBe(
      'Capacity cannot be less than the number of registered students.'
    );
    expect(system.updateCourse('UNKNOWN', 'Computing', 2).success).toBe(false);
    expect(system.findCourse('CS101').getCapacity()).toBe(2);
  });
});

describe('FR-3 Display available courses', () => {
  test('TC-04 lists every course with its remaining seats', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');
    system.addCourse('CS101', 'Introduction to Computing', 3, 2);
    system.addCourse('MATH101', 'Calculus I', 3, 1);
    system.register('STU-1001', 'CS101');

    const courses = system.listAvailableCourses();

    expect(courses).toHaveLength(2);
    expect(courses[0].getRemainingSeats()).toBe(1);
    expect(courses[0].hasAvailableSeat()).toBe(true);
    expect(courses[1].getRemainingSeats()).toBe(1);
  });

  test('TC-13 returns an empty list, not an error, when no course exists', () => {
    expect(system.listAvailableCourses()).toEqual([]);
  });
});

describe('FR-4 Register a student in a course', () => {
  beforeEach(() => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');
    system.addCourse('CS101', 'Introduction to Computing', 3, 1);
  });

  test('TC-05 registers a student successfully in a course with a free seat', () => {
    const result = system.register('STU-1001', 'CS101');

    expect(result.success).toBe(true);
    expect(result.message).toBe('Avery Student registered in CS101.');
    expect(system.findCourse('CS101').getRemainingSeats()).toBe(0);
    expect(result.data.getDate()).toBeInstanceOf(Date);
  });

  test('TC-06 rejects registering the same student twice in the same course (BR-4)', () => {
    system.register('STU-1001', 'CS101');

    const result = system.register('STU-1001', 'CS101');

    expect(result.success).toBe(false);
    expect(result.message).toBe('Avery Student is already registered in CS101.');
    expect(system.registrations).toHaveLength(1);
  });

  test('TC-07 rejects registration in a course that has reached its capacity (BR-4)', () => {
    system.addStudent('STU-1002', 'Jordan Student', 'Temp#5678');
    system.register('STU-1001', 'CS101');

    const result = system.register('STU-1002', 'CS101');

    expect(result.success).toBe(false);
    expect(result.message).toBe('Course CS101 is full.');
    expect(system.registrations).toHaveLength(1);
    expect(system.findCourse('CS101').getRemainingSeats()).toBe(0);
  });

  test('allows a student to withdraw and makes the course seat available again', () => {
    system.register('STU-1001', 'CS101');

    const result = system.unregister('STU-1001', ' CS101 ');

    expect(result.success).toBe(true);
    expect(system.registrations).toHaveLength(0);
    expect(system.findCourse('CS101').getRemainingSeats()).toBe(1);
    expect(system.getStudentCourses('STU-1001').data.totalCredits).toBe(0);
  });

  test('rejects withdrawing from a course the student is not registered in', () => {
    expect(system.unregister('STU-1001', 'CS101')).toMatchObject({
      success: false,
      message: 'Avery Student is not registered in CS101.',
    });
    expect(system.registrations).toHaveLength(0);
    expect(system.findCourse('CS101').getRemainingSeats()).toBe(1);
  });

  test('TC-14 rejects registration when the student or the course does not exist (BR-3)', () => {
    expect(system.register('STU-9999', 'CS101')).toMatchObject({
      success: false,
      message: 'No student found with ID STU-9999.',
    });
    expect(system.register('STU-1001', 'XX999')).toMatchObject({
      success: false,
      message: 'No course found with code XX999.',
    });
    expect(system.registrations).toHaveLength(0);
  });

  test('TC-15 allows up to 18 credit hours and rejects the registration above the limit', () => {
    system.addCourse('MATH101', 'Mathematics', 6, 10);
    system.addCourse('BIO101', 'Biology', 6, 10);
    system.addCourse('PHY101', 'Physics', 6, 10);
    system.addCourse('ART101', 'Art', 1, 10);

    expect(system.register('STU-1001', 'MATH101').success).toBe(true);
    expect(system.register('STU-1001', 'BIO101').success).toBe(true);
    expect(system.register('STU-1001', 'PHY101').success).toBe(true);
    expect(system.getStudentCourses('STU-1001').data.totalCredits).toBe(18);

    expect(system.register('STU-1001', 'ART101')).toMatchObject({
      success: false,
      message: 'Enrolling in ART101 would exceed the 18-credit maximum.',
    });
    expect(system.getStudentCourses('STU-1001').data.totalCredits).toBe(18);
  });

  test('TC-20 reports the full course first when the course is full and the limit is reached', () => {
    system.addStudent('STU-1002', 'Jordan Student', 'Temp#5678');
    system.addCourse('MATH101', 'Mathematics', 9, 10);
    system.addCourse('BIO101', 'Biology', 9, 10);
    system.addCourse('PHY101', 'Physics', 3, 1);
    system.register('STU-1002', 'PHY101');
    system.register('STU-1001', 'MATH101');
    system.register('STU-1001', 'BIO101');

    expect(system.register('STU-1001', 'PHY101')).toMatchObject({
      success: false,
      message: 'Course PHY101 is full.',
    });
  });
});

describe('FR-5 Display a student\'s registered courses', () => {
  test('TC-08 lists the registered courses with the total credit hours', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');
    system.addCourse('CS101', 'Introduction to Computing', 3, 30);
    system.addCourse('MATH101', 'Calculus I', 4, 30);
    system.register('STU-1001', 'CS101');
    system.register('STU-1001', 'MATH101');

    const result = system.getStudentCourses('STU-1001');

    expect(result.success).toBe(true);
    expect(result.data.courses.map((course) => course.getCode())).toEqual(['CS101', 'MATH101']);
    expect(result.data.totalCredits).toBe(7);
  });

  test('TC-16 reports an unknown student and an empty list of registrations (BR-3)', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');

    expect(system.getStudentCourses('STU-9999')).toMatchObject({
      success: false,
      message: 'No student found with ID STU-9999.',
    });

    const result = system.getStudentCourses('STU-1001');
    expect(result.success).toBe(true);
    expect(result.data.courses).toEqual([]);
    expect(result.data.totalCredits).toBe(0);
  });
});

describe('Student sign-in and saved data', () => {
  test('TC-17 authenticates a student with the account password', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');

    expect(system.authenticateStudent('STU-1001', 'Temp#1234')).toMatchObject({
      success: true,
      data: { id: 'STU-1001', name: 'Avery Student' },
    });
    expect(system.authenticateStudent('STU-1001', 'wrong')).toMatchObject({
      success: false,
      message: 'Student ID or password is incorrect.',
    });
    expect(system.authenticateStudent('unknown', 'Temp#1234').success).toBe(false);
  });

  test('TC-18 restores students, courses and registrations from saved data', () => {
    system.addStudent('STU-1001', 'Avery Student', 'Temp#1234');
    system.addCourse('CS101', 'Computing', 3, 2);
    system.register('STU-1001', 'CS101');

    const restored = new RegistrationSystem();
    restored.importData(system.exportData());

    expect(restored.authenticateStudent('STU-1001', 'Temp#1234').success).toBe(true);
    expect(restored.getStudentCourses('STU-1001').data.totalCredits).toBe(3);
    expect(restored.findCourse('CS101').getRemainingSeats()).toBe(1);
  });

  test('TC-19 rejects saved data that has an invalid format', () => {
    expect(() => system.importData(null)).toThrow('Saved registration data has an invalid format.');
    expect(() => system.importData({ students: [], courses: [] })).toThrow(
      'Saved registration data has an invalid format.'
    );
  });
});
