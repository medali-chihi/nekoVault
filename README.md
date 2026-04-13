# NekoVault — Anime & Manga E-Commerce Store

A full-stack e-commerce application for anime and manga merchandise, built with **React + Vite** on the frontend and **Spring Boot 3 + MySQL** on the backend.

---

## Tech Stack

| Layer    | Technology                                              |
| -------- | ------------------------------------------------------- |
| Frontend | React 18, React Router 6, Axios, Tailwind CSS 3, Vite 5 |
| Backend  | Spring Boot 3.2.5, Spring Security, Spring Data JPA     |
| Database | MySQL 8                                                 |
| Auth     | JWT (JJWT 0.12.5), BCrypt                               |
| Build    | Maven (backend), npm (frontend)                         |

---

## Features

- **Product catalog** — browse all products, search by keyword, filter by category
- **Product detail** — full product page with quantity selector
- **Shopping cart** — add/remove/update items, persisted per user
- **Checkout** — place orders from cart (demo payment, no real processing)
- **Order history** — view all past orders with status and item details
- **Wishlist / Favorites** — save products with heart toggle
- **Authentication** — register, login, JWT-based sessions
- **User profile** — update display name, change password
- **Admin panel** — manage products and categories (ADMIN role)
- **Responsive design** — neon dark theme, works on mobile and desktop

---

## Getting Started

### Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm
- MySQL 8 running locally

### 1. Database

MySQL will auto-create the `ecommerce` database on first startup. Just make sure MySQL is running.

If your MySQL root password is not empty, update `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=your_password
```

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`.

On first run, the `DataInitializer` seeds:

- Admin user: `admin@anime-store.com` / `admin123`
- 5 categories: Manga Books, Anime Figures, Posters, Accessories, Collectibles
- 5 sample products

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app starts on `http://localhost:5173`. API calls are proxied to `localhost:8080`.

---

## Project Structure

```
├── backend/
│   └── src/main/java/com/ecommerce/
│       ├── config/          # Security, CORS, DataInitializer
│       ├── controller/      # REST controllers
│       ├── dto/             # Request/response DTOs
│       ├── entity/          # JPA entities
│       ├── repository/      # Spring Data repositories
│       ├── security/        # JWT filter, UserDetails, JwtService
│       └── service/         # Business logic
│
└── frontend/
    └── src/
        ├── api/             # Axios client with JWT interceptor
        ├── components/      # Navbar, ProductCard, FavoriteHeart
        ├── context/         # AuthContext, CartContext, FavoritesContext
        └── pages/           # All route pages
```

---

## API Endpoints

### Auth

| Method | Path                 | Auth   |
| ------ | -------------------- | ------ |
| POST   | `/api/auth/register` | Public |
| POST   | `/api/auth/login`    | Public |

### Products

| Method | Path                                | Auth   |
| ------ | ----------------------------------- | ------ |
| GET    | `/api/products?search=&categoryId=` | Public |
| GET    | `/api/products/{id}`                | Public |
| POST   | `/api/products`                     | ADMIN  |
| PUT    | `/api/products/{id}`                | ADMIN  |
| DELETE | `/api/products/{id}`                | ADMIN  |

### Categories

| Method | Path              | Auth   |
| ------ | ----------------- | ------ |
| GET    | `/api/categories` | Public |
| POST   | `/api/categories` | ADMIN  |

### Cart

| Method | Path                            | Auth          |
| ------ | ------------------------------- | ------------- |
| GET    | `/api/cart/{userId}`            | Authenticated |
| POST   | `/api/cart/add`                 | Authenticated |
| PUT    | `/api/cart/update`              | Authenticated |
| DELETE | `/api/cart/remove/{cartItemId}` | Authenticated |

### Orders

| Method | Path                            | Auth          |
| ------ | ------------------------------- | ------------- |
| POST   | `/api/orders/checkout/{userId}` | Authenticated |
| GET    | `/api/orders/user/{userId}`     | Authenticated |
| GET    | `/api/orders/{orderId}`         | Authenticated |

### Favorites

| Method | Path                                | Auth          |
| ------ | ----------------------------------- | ------------- |
| GET    | `/api/favorites/{userId}`           | Authenticated |
| POST   | `/api/favorites/add`                | Authenticated |
| DELETE | `/api/favorites/remove/{productId}` | Authenticated |

### Users

| Method | Path                           | Auth          |
| ------ | ------------------------------ | ------------- |
| PUT    | `/api/users/{userId}/profile`  | Authenticated |
| PUT    | `/api/users/{userId}/password` | Authenticated |

---

## Environment Variables

### Frontend (`.env` in `frontend/`)

```env
VITE_API_URL=   # Leave empty to use Vite proxy (default for dev)
```

### Backend (`application.properties`)

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ecommerce?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=

app.jwt.secret=ChangeThisToAVeryLongSecretKeyAtLeast32CharsForHS256!!
app.jwt.expiration-ms=86400000
```

> **Important:** Change `app.jwt.secret` to a strong random value before deploying.

---

## Demo Credentials

| Role   | Email                  | Password |
| ------ | ---------------------- | -------- |
| Admin  | admin@anime-store.com  | admin123 |
| Client | Register a new account | —        |
