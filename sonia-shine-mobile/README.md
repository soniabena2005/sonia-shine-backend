# Sonia Shine Mobile

**Student:** Benamaouche Sonia
**Module:** WAMD, TD-TP 5 (React Native mobile application), ENSTA SS/IA, first semester 2026

## Application description

Sonia Shine Mobile is the mobile version of the Sonia Shine online boutique (gold-finish stainless steel accessories) built in the previous labs. It is a React Native application made with Expo. It does not have its own backend or database: it reuses the Node.js / Express REST API, the authentication and the MongoDB database of the previous labs, extended with endpoints for reviews, orders and photo upload.

```
React Native (Expo) app  ->  Express REST API  ->  MongoDB database
   this repository           sonia-shine-backend
```

Backend repository: https://github.com/soniabena2005/sonia-shine-backend
Web frontend repository: https://github.com/soniabena2005/Sonia_Shine

## Technologies used

- React Native with Expo (JavaScript)
- React Navigation (native stack) for the navigation between screens
- Fetch API for the HTTP requests
- React Context and `useReducer` for the session and the cart
- `expo-secure-store` to keep the JWT on the phone
- `expo-image-picker` to choose product photos
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT

## API used

The application calls the API of the backend. The base address is set in `.env` (`EXPO_PUBLIC_API_URL`).

| Method | Endpoint | Used for | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Log in, receive the JWT | Public |
| GET | `/api/products` | Product list | Public |
| GET | `/api/products/:id` | Product details | Public |
| POST | `/api/products` | Add a product | Admin |
| PUT | `/api/products/:id` | Edit a product | Admin |
| DELETE | `/api/products/:id` | Delete a product | Admin |
| POST | `/api/upload` | Upload a product photo | Admin |
| GET | `/api/products/:id/reviews` | Read the reviews | Public |
| POST | `/api/products/:id/reviews` | Add or replace a review | Logged in |
| DELETE | `/api/reviews/:id` | Delete a review | Admin |
| POST | `/api/orders` | Place an order | Logged in |
| GET | `/api/orders/mine` | My orders | Logged in |
| GET | `/api/orders` | All orders | Admin |
| PATCH | `/api/orders/:id` | Change the order status | Admin |

Product photos are loaded from the same server: `/products/<file>` (photos of the shop) and `/uploads/<file>` (photos added by the admin).

## Main features

- Registration and login with field validation; the JWT is kept in the secure storage of the phone. Guests can browse.
- Product list from MongoDB with search, category filters, pull-to-refresh and ratings.
- Product details with stock, quantity choice and "Add to cart".
- Star reviews with comments; the admin can delete them.
- Cart and checkout (full name, phone, address) with cash on delivery; the shop calls the customer to confirm.
- "My orders" for customers. An orders board for the admin: call, confirm, send to delivery, mark as delivered or cancel.
- Admin: add, edit and delete products, with a photo chosen from the phone.
- Loading indicators, error messages with "Try again", time-outs and automatic log-out when the token expires.

## Screens

| Screen | File in `src/screens/` |
|---|---|
| Login / Sign up | `LoginScreen.js` |
| Products | `ProductsScreen.js` |
| Product details and reviews | `ProductDetailsScreen.js` |
| Cart | `CartScreen.js` |
| Checkout | `CheckoutScreen.js` |
| My orders / Orders board | `OrdersScreen.js` |
| Add / edit product | `ProductFormScreen.js` |

## Project structure

```
sonia-shine-mobile/
├── App.js                      navigation and providers
├── .env.example                API address placeholder
└── src/
    ├── api/client.js           Fetch wrapper (JSON, token, errors, time-out)
    ├── components/             Button, loading, error state, product card, header buttons
    ├── context/                AuthContext (session, JWT) and CartContext
    ├── screens/                the screens
    ├── utils/format.js         price format
    ├── config.js               API address
    └── theme.js                colors and fonts
```

## Run the application

You need Node.js 22.13 or later (or 24.3 or later), Android Studio with an Android emulator (or an Android phone with Expo Go), and the backend running with its MongoDB database.

**1. Start the backend** (terminal 1, in the backend folder)

```bash
npm install
npm start
```

The API runs on http://localhost:3000. It must contain the products and an admin account (see the backend README).

**2. Install and start the mobile app** (terminal 2, in this folder)

```bash
npm install
cp .env.example .env
npx expo start
```

On Windows PowerShell, use `copy .env.example .env`.

**3. Open the app**

- Android emulator: start an emulator from Android Studio (Device Manager), then press `a` in the terminal. Expo installs Expo Go on the emulator and opens the app.
- Physical Android phone: install Expo Go from the Play Store (this project uses Expo SDK 58), connect the phone to the same Wi-Fi as the computer, and scan the QR code shown in the terminal.

**API address in `.env`**

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| Android emulator | `http://10.0.2.2:3000/api` (`10.0.2.2` is the computer seen from the emulator) |
| Physical phone | `http://<IP address of the computer>:3000/api`, for example `http://192.168.1.20:3000/api` |

After changing `.env`, restart Expo with `npx expo start -c`. On a physical phone, allow Node.js through the Windows firewall when it asks.

## Test checklist

| Test | Expected result |
|---|---|
| Open the app with the backend running | The login screen appears |
| Sign up with a new email | "Account created. You can log in now." |
| Log in with a wrong password | Error message from the API |
| Log in, or continue as a guest | The product list loads from MongoDB (loading indicator first) |
| Search a word, choose a category | The list is filtered |
| Pull the list down | The list is refreshed |
| Tap a product | The details screen opens with the photo, price, description and stock |
| Add to cart, open the cart | The item, the quantity and the total are correct |
| Log in as the admin, open a product | The "Delete this product (admin)" button is shown |
| Stop the backend, open the app | Error message and "Try again" button |
| Close and reopen the app while logged in | The user is still logged in |
| Add a product as admin, with a photo | It appears in the list |
| Leave a review | The average and the number of reviews change |
| Place an order | Confirmation message; the order is on the admin board |

## Notes

- Orders, reviews and products are stored in MongoDB. The cart is kept in memory and is emptied when the app is closed.
- The JWT expires after the time set in the backend (1 hour by default).
- The `.env` file is not committed. Only `.env.example` is in the repository.