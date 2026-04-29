# ShopNova E-Commerce API & Web Application

A full-stack, responsive E-Commerce application with a robust REST API backend built using Spring Boot and a modern, premium web UI built with Vanilla HTML/CSS/JS.

---

## 🛠️ Technology Stack

### Backend
- **Java 17+** (Developed and tested on Java 23)
- **Spring Boot 3.2.5** (REST API Framework)
- **Spring Data JPA & Hibernate** (ORM & Database connection)
- **H2 / MySQL** (In-Memory Database for rapid development/testing, switchable to MySQL)
- **Maven** (Dependency Management & Build Tool)

### Frontend
- **HTML5** (Semantic structure)
- **Vanilla CSS3** (Custom design system featuring CSS Grid/Flexbox, Glassmorphism, and dynamic micro-animations)
- **Vanilla JavaScript (ES6+)** (Client-side state management, async Fetch API for backend integration)

---

## 🔌 API Endpoints

The backend provides a complete RESTful API for managing products and placing orders.

### 📦 Products
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| `POST` | `/products` | Add a new product | `{"productName": "...", "category": "...", "price": 0.00, "stockQuantity": 0}` | `201 Created` |
| `GET` | `/products` | Get all products | None | `200 OK` (Array of Products) |
| `GET` | `/products/{id}` | Get product by ID | None | `200 OK` (Single Product) |
| `PUT` | `/products/{id}` | Update product details | (Same as POST) | `200 OK` |
| `DELETE` | `/products/{id}` | Delete a product | None | `204 No Content` |

### 🛒 Orders
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| `POST` | `/orders` | Place a new order | `{"productId": 1, "quantity": 2}` | `201 Created` |

*Note: Placing an order automatically validates and deducts the item `quantity` from the product's `stockQuantity`.*

---

## 📑 Procedure For Documentation & Testing

If you are submitting this for an academic assignment or portfolio, follow these steps to demonstrate the application:

### 1. Running the Project
Ensure you have the JDK correctly configured on your terminal.
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-23"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
mvn spring-boot:run
```

### 2. Demonstrating the Frontend UI
1. Open your browser and navigate to **http://localhost:8080**.
2. **Add Products:** Click the floating `+` button in the bottom left, fill in the product details (e.g., iPhone 15, Electronics, ₹75000, 10 stock), and click "Add Product".
3. **Verify Display:** Show the product appearing dynamically in the grid with proper formatting and "In Stock" labels.
4. **Place Order:** Click **"🛒 Add to Cart"**, open the sidebar cart, specify quantity, and click **"Place Order"**.
5. **Observe Business Logic:** Highlight how the stock of the product decreases instantly without requiring a page reload.

### 3. Demonstrating API via Postman
1. Open **Postman**.
2. Click **Import** and upload the `ecommerce_postman_collection.json` file located in the root of this project folder.
3. Open the imported collection folder and click **Send** on the various pre-configured endpoints to prove the backend executes CRUD operations correctly.

### 4. Demonstrating the Database
1. With the application running, go to **http://localhost:8080/h2-console**.
2. Use the following credentials:
   - **JDBC URL:** `jdbc:h2:mem:ecommerce_db`
   - **User Name:** `sa`
   - **Password:** `password`
3. Click **Connect** and run a `SELECT * FROM PRODUCTS;` SQL query to show the professor/reviewer the data physically persisting in the relational database.
