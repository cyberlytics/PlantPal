# PlantPal – The Digital Twin for Your Garden

This project consists of multiple services that are started via `docker-compose.yml`:  
- **plantpal-frontend** (React/Vite)  
- **plantpal-backend** (Python/FastAPI)  
- **plantpaldb** (MySQL)

---

## How to Run

- **clone repo**: `git clone https://git.oth-aw.de/51ff/xyz-2025ss-teamgreen-plantpal.git` 
- **change dir**: `cd xyz-2025ss-teamgreen-plantpal` 
- **create plantpal Network**: `sudo docker network create --driver=bridge --subnet=10.124.124.0/24 xyz-2025ss-teamgreen-plantpal_plantpalnet` 
- **build container**: `docker compose build` 
- **run container**: `docker compose up` 
- **Access Plantpal under**: http://10.124.124.4:3000

## 🔧 Important Environment Variables

### 1. `DB_PASS` (Backend & Database)

- **Description**: Password used for authentication between the **backend** and the **MySQL database**.
- **Usage**:
  - In `docker-compose.yml`, under the `backend` service:
    ```yaml
    environment:
      DB_PASS: 'password!'
    ```
  - In the file `./sys-src/plantpal-backend/database/create_db.sql`, e.g.:
    ```sql
    CREATE USER 'serviceuser'@'%' IDENTIFIED BY 'password!';
    ```

> **Make sure this value is consistent in both places** to ensure a successful connection.

---

### 2. `CORS_HOSTS` (Backend)

- **Description**: A list of URLs that are allowed to access the backend (for browser requests).
- **Usage**:
  - In `docker-compose.yml`, under the `backend` service:
    ```yaml
    environment:
      CORS_HOSTS: '["http://localhost:8080", "http://plant-pal.duckdns.org"]'
    ```
- **Tip**: Include all production and local frontend URLs that will access the backend.

---

### 3. `MYSQL_ROOT_PASSWORD` (MySQL Database)

- **Description**: Password for the MySQL root user.
- **Usage**:
  - In `docker-compose.yml`, under the `mysql` service:
    ```yaml
    environment:
      MYSQL_ROOT_PASSWORD: 'admin!'
    ```

> This password is set when the container is first started. Changing it later requires removing the container or volume.

---

### 4. `VITE_API_BASE_URL` (Frontend)

- **File**: `./sys-src/plantpal-frontend/vite.env`  
- **Description**: Specifies the address where the backend is reachable – used for API requests in the frontend.
- **Example**:
  ```env
  VITE_API_BASE_URL=plant-pal-api.duckdns.org

