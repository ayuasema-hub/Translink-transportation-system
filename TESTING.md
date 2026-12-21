# TransLink – Software Testing Documentation

## 1. Introduction

TransLink uses automated unit testing to verify important transportation and booking business logic.

The project uses **Vitest** as its automated testing framework.

## 2. Testing Environment

| Item                 | Configuration                      |
| -------------------- | ---------------------------------- |
| Testing framework    | Vitest                             |
| Programming language | JavaScript                         |
| Test environment     | jsdom                              |
| Test file            | `src/tests/transportLogic.test.js` |
| Test command         | `npm run test:run`                 |

## 3. Test Coverage

The current automated test suite covers five functional areas.

| Test ID | Function                      | Test scenario                         | Expected result                    |
| ------- | ----------------------------- | ------------------------------------- | ---------------------------------- |
| TC-01   | isBookingOpen()               | Booking before deadline               | Booking allowed                    |
| TC-02   | isBookingOpen()               | Booking after deadline                | Booking rejected                   |
| TC-03   | isBookingOpen()               | Cancelled trip                        | Booking rejected                   |
| TC-04   | getTripSeatSummary()          | Occupied and reserved seats           | Correct seat counts                |
| TC-05   | getTripSeatSummary()          | Available seats and occupancy         | Correct availability and occupancy |
| TC-06   | calculateTotalFare()          | Multiple journey legs                 | Correct total fare                 |
| TC-07   | calculateTotalFare()          | Empty booking                         | Zero fare                          |
| TC-08   | validateVehicleAvailability() | Operational vehicle without conflicts | Vehicle accepted                   |
| TC-09   | validateVehicleAvailability() | Vehicle under maintenance             | Vehicle rejected                   |
| TC-10   | validateVehicleAvailability() | Overlapping vehicle schedule          | Vehicle rejected                   |
| TC-11   | validateDriverAvailability()  | Available driver without conflicts    | Driver accepted                    |
| TC-12   | validateDriverAvailability()  | Inactive driver                       | Driver rejected                    |

## 4. Test Execution Results

The automated test suite was previously executed using:

```bash
npm run test:run
```

Recorded result:

- Test files: 1 passed
- Total tests: 12 passed
- Failed tests: 0

All 12 automated test cases passed in that recorded run.

## 5. Additional Quality Checks

The project also uses ESLint for code quality verification and Vite for production builds.

Commands:

```bash
npm run lint
npm run build
```

Both commands completed successfully in the previous local verification.

## 6. Testing Limitations

The current test suite focuses on unit testing of transportation business logic.

It does not yet establish complete end-to-end testing of all user interfaces, authentication workflows, payment simulation, or interactions between all application modules.

Additional integration and browser-based tests can be added in future development.

## 7. Conclusion

Automated testing helps verify the correctness of important TransLink business rules, including booking deadlines, seat availability, fare calculation, vehicle scheduling, and driver availability.

The recorded test results demonstrate that all 12 existing automated test cases passed.
