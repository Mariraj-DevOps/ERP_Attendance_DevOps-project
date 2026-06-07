# Kubernetes Deployment & Microservices Architecture

This document explains the connections, data flows, and Kubernetes (K8s) deployment strategy for the College Attendance Management microservices architecture.

## Microservices Flow & Connection

1. **API Gateway (`api-gateway` | Port: 5000)**
   - **Role:** Single point of entry for the frontend (`React/Vite`).
   - **Flow:** The frontend sends all API requests to `http://localhost:5000`. The gateway inspects the URL path and proxies it to the respective microservice.
   - **Routing Rules:**
     - `/api/auth/*` → `auth-service` (Port: 5001)
     - `/api/users/*` → `user-service` (Port: 5002)
     - `/api/academic/*` → `academic-service` (Port: 5003)
     - `/api/communication/*` → `communication-service` (Port: 5004)
     - `/api/analytics/*` → `analytics-service` (Port: 5005)

2. **Shared Database Module (`shared`)**
   - **Role:** Centralized configuration (`config/ports.js`, `database.js`), Database Models, and Migrations.
   - **Flow:** Each microservice dynamically imports `database.js` and only the models it requires. Because they all share the exact same Sequelize instance, advanced relationships (like `Message.belongsTo(User)`) continue to work seamlessly across microservices.

3. **Frontend Connection**
   - In your frontend configuration (`utils/api.ts` or `.env`), you only need to set `VITE_API_URL=http://localhost:5000/api`. The gateway handles everything else.

---

## Kubernetes (K8s) Setup Strategy

### 1. ConfigMap for Ports & Database
Instead of hardcoding ports in each service, K8s should provide them via environment variables managed by a ConfigMap.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: erp-config
data:
  DB_HOST: "postgres-service"
  DB_PORT: "5432"
  AUTH_SERVICE_PORT: "5001"
  USER_SERVICE_PORT: "5002"
  # ... etc
```

### 2. Pods / Deployments Setup
Each microservice will have its own Deployment and Service. For example, `auth-service`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: your-registry/auth-service:latest
        ports:
        - containerPort: 5001
        envFrom:
        - configMapRef:
            name: erp-config
```

### 3. Ingress Connection & Flow
For external access, an **Ingress Controller** (like NGINX) replaces the Node.js API Gateway, handling routing natively at the cluster edge.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: erp-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /$1
spec:
  rules:
  - host: api.erp.local
    http:
      paths:
      - path: /api/auth/?(.*)
        pathType: Prefix
        backend:
          service:
            name: auth-service
            port:
              number: 5001
      - path: /api/users/?(.*)
        pathType: Prefix
        backend:
          service:
            name: user-service
            port:
              number: 5002
```

**Data Flow in K8s:**
`Frontend / Client` ➔ `Ingress Controller (api.erp.local/api/auth/login)` ➔ `auth-service Pod (Port 5001)` ➔ `PostgreSQL Pod (Port 5432)`.

### 4. Shared Uploads Persistent Volume Claim (PVC)
To handle user uploads in a distributed architecture, we mount a shared Persistent Volume across `api-gateway` (for serving static files) and `communication-service` (for writing files).

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: uploads-pvc
spec:
  accessModes:
    - ReadWriteMany
  resources:
    requests:
      storage: 5Gi
```

**Volume Mount Example in Deployment:**
```yaml
      containers:
      - name: communication-service
        image: your-registry/communication-service:latest
        volumeMounts:
        - name: uploads-volume
          mountPath: /app/uploads
      volumes:
      - name: uploads-volume
        persistentVolumeClaim:
          claimName: uploads-pvc
```
