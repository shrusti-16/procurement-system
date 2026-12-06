# Procurement and Purchase Order Management System

Full-stack academic project: Angular 22 frontend, Spring Boot 4 REST backend, MySQL 8 database.

## Problem and scope
Organisations that track purchase requests, suppliers, quotations and orders in spreadsheets suffer from duplicate requests, weak traceability and delayed approvals. This application digitises the procure-to-order workflow: supplier and product masters, purchase requisitions, quotation capture and comparison, and purchase orders with status tracking.
Out of scope: payment processing, inventory accounting, ERP integration and login/security.

## Tech stack
- Frontend: Angular, Angular Router, reactive forms, HttpClient, Bootstrap
- Backend: Java 17, Spring Boot (Web, Data JPA, Validation), Lombok
- Database: MySQL 8 (InnoDB)
- Testing: Postman, browser developer tools, MySQL Workbench

## Project structure
```
demoprocurement-backend/   Spring Boot API (controller, service, repository, entity, exception)
procurement-ui/            Angular application
database/procurement_db.sql   Schema and sample data
postman/                   Postman collection
```

## Setup
### 1. Database
1. Install MySQL 8 and create the database by importing the script:
   `mysql -u root -p < database/procurement_db.sql`
   (or run `CREATE DATABASE procurement_db;` and let Hibernate create the tables on startup).

### 2. Backend
1. Open `demoprocurement-backend/src/main/resources/application.properties`.
2. Set `spring.datasource.password` to your MySQL root password.
3. Run `DemoprocurementBackendApplication` from VS Code, or `./mvnw spring-boot:run`.
4. The API runs at `http://localhost:8080`.

### 3. Frontend
```
cd procurement-ui
npm install
ng serve
```
Open `http://localhost:4200`.

## REST API
| Resource | Endpoints |
|---|---|
| Suppliers | GET/POST `/api/suppliers`, GET/PUT/DELETE `/api/suppliers/{id}` |
| Products | GET/POST `/api/products`, GET/PUT/DELETE `/api/products/{id}` |
| Requisitions | GET/POST `/api/requisitions`, GET/PUT/DELETE `/api/requisitions/{id}` |
| Quotations | GET/POST `/api/quotations` (optional `?requisitionId=`), GET/PUT/DELETE `/api/quotations/{id}` |
| Purchase orders | GET/POST `/api/purchase-orders`, GET/PUT/DELETE `/api/purchase-orders/{id}` |
| Dashboard | GET `/api/dashboard` |

Errors are returned as JSON with `status`, `error`, `message` and `fieldErrors`:
400 validation, 404 not found, 409 business rule or duplicate.

## Business rules
- Supplier code, SKU, request number, quotation number and PO number must be unique.
- A supplier referenced by a quotation or order cannot be deleted; deactivate it instead.
- Only DRAFT requisitions can be deleted; a CLOSED requisition cannot be edited.
- Quotations and orders require an ACTIVE supplier and an open requisition.
- Only CREATED purchase orders can be modified or deleted.
- Amounts and quantities must be positive; delivery dates cannot precede order dates.

## Additional features
- Google Maps link on the supplier detail page
- CSV export on every list page
- Print / Save as PDF on detail pages
- Quotation comparison view with lowest-price and fastest-delivery highlights

## Team
Group / Team / Batch: [team or batch name]
| Member |
|---|---|
| [SHRUSTI.] |
| [Vinuta M M] |
| [Surabhi K S] |
| [Vidya Shree] |