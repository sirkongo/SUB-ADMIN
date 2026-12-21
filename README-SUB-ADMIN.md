# SIR KONG RIDES — Independent Sub-Admin Frontend

This is a separate frontend starter assembled from the supplied `KONG-ADMIN-main (7).zip`.
It is intended for deployment to its own subdomain and uses the existing backend API configuration copied from the main admin frontend.

## Included pages
- `login.html`
- `bookings.html`
- `booking-details.html`
- `customers.html`
- `support.html`
- `messages.html`
- `vehicles.html`
- `destinations.html`

The navigation exposes only Bookings, Customers, Support, Messages, Vehicles and Destinations. Booking details is opened from the bookings workflow.

## Important: integration is not yet complete
This ZIP is a frontend starter, not a verified production-ready staff system. The uploaded source archive contains frontend code only. The backend was not supplied, so these items must be checked against the live backend before deployment:

1. **Staff authentication:** the copied login/auth client currently uses the main admin auth flow. The backend must authenticate a staff/sub-admin account and reject unauthorized roles. Do not assume an ordinary customer or unrestricted administrator login is suitable.
2. **Authorization:** backend middleware must enforce permissions for every request. Hiding links or controls in this frontend is not security.
3. **Bookings/customers:** verify that the existing endpoints authorize the intended staff role and expose only the fields workers should see.
4. **Support:** verify the staff ticket list, ticket read, reply and status endpoints.
5. **Messages:** the source `messages.js` explicitly reports that the backend does not currently expose a staff inbox or staff reply endpoints. This page therefore remains a placeholder until those backend endpoints exist.
6. **Vehicles:** the source vehicles page only reads `/vehicles`. The create/edit form is not included, and create/edit/delete controls are removed from the sub-admin UI. The staff availability update endpoint and allowed status values (Available, Maintenance, Inactive) must be confirmed and then wired in. Backend must reject all other vehicle mutations for this role.
7. **Destinations:** verify staff authorization for editing and deleting destinations. The existing role map in the supplied frontend grants destination access to administrator/super-administrator only, so staff permissions need deliberate backend and frontend role configuration.
8. **Deployment:** configure the subdomain, HTTPS, CORS, cookie settings and any allowed origins in the backend. Test login, refresh, logout and direct API access on the deployed subdomain.

## Source files
The shared styles, components, page controllers, logo, API client and auth client are copied from the supplied main admin ZIP. Page HTML keeps the existing page IDs and form/table hooks wherever possible.

## Before production
Do not publish this as a finished staff panel until the backend authorization and the three noted integration gaps (staff messaging, vehicle availability update, destination staff permission) are implemented and tested.
