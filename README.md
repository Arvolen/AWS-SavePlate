

<img width="975" height="311" alt="image" src="https://github.com/user-attachments/assets/d18e2a9f-3da5-4d7c-a20e-654039f1ea41" />


Makan Save is a cloud-based platform designed to reduce food waste by connecting surplus food from restaurants and organisations with people in need. The entire system is deployed on Amazon Web Services (AWS) to ensure scalability, reliability, and low operating costs.

The frontend is a React application built with Vite and hosted on Amazon S3 using static website hosting. Users and administrators access the platform through a web browser, where the frontend securely communicates with the backend via API requests.

The backend is powered by a Django application running on Amazon EC2, which handles authentication, business logic, and data processing. Application data such as user profiles, food listings, and transactions are stored in Amazon DynamoDB, providing fast and scalable NoSQL storage. To improve user engagement, Amazon SNS is integrated to send real-time email or SMS notifications when new surplus food is available.
