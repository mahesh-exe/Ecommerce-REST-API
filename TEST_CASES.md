# E-Commerce API Test Cases

This document outlines the test cases covering various scenarios for product management, product availability, and order placement. These can be executed manually via the Web UI, Postman, or implemented as automated integration tests.

---

## 1. Product Management Test Cases

### TC-01: Create Product Successfully
* **Objective:** Verify a product can be added with valid data.
* **Pre-condition:** API is running.
* **Action:** Send `POST /products` with `{"productName": "Laptop", "category": "Electronics", "price": 45000.00, "stockQuantity": 10}`.
* **Expected Result:** Status `201 Created`. The response returns the saved product including the generated `productId`.

### TC-02: Create Product with Invalid Price
* **Objective:** Verify validation rules prevent negative or zero pricing.
* **Action:** Send `POST /products` with price set to `-100` or `0`.
* **Expected Result:** Status `400 Bad Request`. System throws a validation error indicating "Price must be greater than 0".

### TC-03: Create Product with Negative Stock
* **Objective:** Verify validation rules prevent negative stock insertion.
* **Action:** Send `POST /products` with `stockQuantity` set to `-5`.
* **Expected Result:** Status `400 Bad Request`. System throws a validation error indicating "Stock quantity cannot be less than 0".

---

## 2. Product Availability & Order Placement Test Cases

### TC-04: Place Order Successfully (In Stock)
* **Objective:** Verify an order can be placed when sufficient stock is available, and verify stock deduction.
* **Pre-condition:** A product exists (ID: 1) with `price` ₹500 and `stockQuantity` 10.
* **Action:** Send `POST /orders` with `{"productId": 1, "quantity": 2}`.
* **Expected Result:** 
    1. Status `201 Created`. Order is recorded with `totalPrice` ₹1000.
    2. Check `GET /products/1` -> `stockQuantity` should now be exactly `8`.

### TC-05: Place Order Insufficient Stock
* **Objective:** Verify system prevents ordering more items than what is physically available.
* **Pre-condition:** Product exists (ID: 1) with `stockQuantity` 5.
* **Action:** Send `POST /orders` with `quantity` 10.
* **Expected Result:** Status `400 Bad Request` (or `404/500` depending on global exception handler configuration). Error message clearly states "Insufficient stock available". Order is NOT created.

### TC-06: Place Order for Out-of-Stock Product
* **Objective:** Verify system prevents order placement for products with 0 stock.
* **Pre-condition:** Product exists (ID: 2) with `stockQuantity` 0. (Via Web UI, the "Add to Cart" button is disabled).
* **Action:** Send `POST /orders` with `{"productId": 2, "quantity": 1}`.
* **Expected Result:** Status `400 Bad Request`. Error message states "Insufficient stock" or "Out of Stock".

### TC-07: Place Order for Non-Existent Product
* **Objective:** Verify system behavior when providing an invalid product ID.
* **Action:** Send `POST /orders` with `{"productId": 9999, "quantity": 1}`.
* **Expected Result:** Status `404 Not Found` with a specific `ResourceNotFoundException` message indicating "Product not found with id: 9999".

---

## 3. UI/Frontend Flow Test Cases (End-to-End)

### TC-08: UI Add to Cart
* **Objective:** Verify the shopping cart correctly accumulates prices and prevents adding out-of-stock items.
* **Action:** 
    1. Navigate to Web UI.
    2. Click 'Add to Cart' on an in-stock item.
    3. Try to click 'Add to Cart' on an out-of-stock item.
* **Expected Result:** In-stock item appears in cart sidebar. The out-of-stock button should be greyed out and unclickable.

### TC-09: UI End-to-End Order Fulfilment
* **Objective:** Verify the complete frontend-to-backend flow.
* **Action:** 
    1. Open UI. Add a product via the FAB '+' button (Stock: 1).
    2. Add product to cart. Open Cart side-panel.
    3. Set order quantity to 1. Click "Place Order".
* **Expected Result:** 
    1. Success toast notification "Order Placed!" appears.
    2. Cart empties itself automatically.
    3. Application automatically reloads the grid, and that product immediately updates to show **"Out of stock"** and disables the cart button.
