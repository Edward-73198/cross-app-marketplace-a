# Marketplace A
## Cross-Application REST API Integration

### 1. Student Information

- Student ID: 73198
- Partner Student ID: 73414
- Application: Marketplace A
- Partner Application: Glow Beauty Boutique

### 2. Application Description

Marketplace A is a web application developed for the Cross-Application REST API Integration assignment.

The application allows users to view and manage products such as laptops, keyboards, mice, and other computer accessories.

Marketplace A operates independently with its own backend, database, and REST API.

The application integrates with Glow Beauty Boutique, developed by Student B (73414).

Both applications communicate using REST APIs and exchange product information in JSON format.

Marketplace A retrieves beauty products from Glow Beauty Boutique and displays them in the External Supplier Products section.

Each application maintains its own database.

### 3. My Deployed Application

[Open Marketplace A](https://edward-73198.github.io/cross-app-marketplace-a/)

### 4. Partner's Deployed Application

[Open Glow Beauty Boutique](https://cross-application-rest-api.onrender.com/)

### 5. Partner's GitHub Repository

[Glow Beauty Boutique GitHub Repository](https://github.com/vistula-team-project-73414/cross-application-rest-api)

### 6. REST API Documentation

#### Marketplace A REST API

Backend:

https://cross-app-marketplace-a.onrender.com

#### Get All Products

GET /api/products

Example JSON response:

[
  {
    "id": 1,
    "name": "laptop",
    "description": "Gaming laptop",
    "price": 999.99
  },
  {
    "id": 2,
    "name": "mouse",
    "description": "wireless mouse",
    "price": 89.99
  }
]

#### Get Product by ID

GET /api/products/1

#### Add Product

POST /api/products

Example JSON request:

{
  "name": "Keyboard",
  "description": "Mechanical keyboard",
  "price": 89.99
}

#### Update Product

PUT /api/products/1

#### Delete Product

DELETE /api/products/1

Note: Product modifications may require authentication or be disabled in the deployed version.

#### Partner REST API

GET https://cross-application-rest-api.onrender.com/products

Example JSON response:

[
  {
    "id": 1,
    "name": "Rose Face Cream",
    "description": "Hydrating facial moisturizer",
    "price": 19.99,
    "category": "Skincare"
  }
]

### 7. Architecture

Marketplace A:
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js and Express
- Database: Supabase
- Hosting: GitHub Pages and Render
  ![Marketplace A Architecture Diagram](Designer%20%281%29.png)
Glow Beauty Boutique:
- Frontend: Vaadin
- Backend: Java Spring Boot
- Database: PostgreSQL
- Hosting: Render

Both applications exchange product data through REST APIs using JSON.

Each application manages its own database.

### 8. Running Marketplace A Locally

#### Requirements
- Node.js
- npm
- Git
- Supabase project credentials

#### Installation

1. Clone the repository:

```bash
git clone https://github.com/Edward-73198/cross-app-marketplace-a.git
```

2. Open the backend folder:

```bash
cd cross-app-marketplace-a/backend
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file inside the backend folder with:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
PARTNER_API_URL=https://cross-application-rest-api.onrender.com
PORT=3000
```

5. Start the backend:

```bash
npm start
```

6. Open the frontend using a local development server.

7. Verify that local and external products load successfully.

**Security:** Never commit the `.env` file or secret keys to GitHub.

### 9. Screenshots

The screenshots folder will contain:

1. Marketplace A homepage
2. Local products from Supabase
3. External products from Glow Beauty Boutique
4. Marketplace A REST API JSON response
#### Marketplace A Homepage
#### Local Products

![Local Products](local-products.png)
![Marketplace A Homepage](marketplace-homepage.png)
#### External Supplier Products
#### REST API JSON Response

![Marketplace A REST API Response](api-response.png)

![External Supplier Products](external-products.png)
Screenshots will be added after capturing them.

### 10. Conclusion

Marketplace A demonstrates cross-application REST API integration between two independent web applications.

The project shows how applications built with different technologies can communicate using HTTP requests and JSON without sharing a database.
